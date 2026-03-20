require("dotenv").config();
require("./db");

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const sessionRoutes = require("./routes/sessions");
const runRoute = require("./routes/run");
const Session = require("./models/Session");

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: "*" }));
app.use(express.json());

// ─── REST Routes ─────────────────────────────────────────────────────────────
app.use("/api/sessions", sessionRoutes);
app.use("/run", runRoute);

// Health check
app.get("/", (req, res) => res.json({ status: "ok", message: "Interview Platform API" }));

// ─── HTTP + Socket.IO Server ─────────────────────────────────────────────────
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// Track connected users per room: Map<roomId, Set<{socketId, username, role}>>
const roomUsers = new Map();

// Throttle map for code history snapshots
const lastHistorySave = {};

io.on("connection", (socket) => {
  console.log(`[Socket] Connected: ${socket.id}`);

  // ── Waiting Room ───────────────────────────────────────────────────────────
  socket.on("join_request", ({ roomId, username, role }) => {
    socket.data = { username, role };
    socket.to(roomId).emit("candidate_waiting", { socketId: socket.id, username });
  });

  socket.on("admit_candidate", ({ socketId, roomId }) => {
    const candidateSocket = io.sockets.sockets.get(socketId);
    if (candidateSocket) {
      candidateSocket.emit("join_approved", { roomId });
    }
  });

  socket.on("deny_candidate", ({ socketId }) => {
    const candidateSocket = io.sockets.sockets.get(socketId);
    if (candidateSocket) {
      candidateSocket.emit("join_denied");
    }
  });

  // ── Room Management ────────────────────────────────────────────────────────
  socket.on("join_room", async ({ roomId, username, role }) => {
    socket.join(roomId);
    socket.data = { username, role, roomId };
    socket.username = username || "Anonymous";
    socket.role = role || "Candidate";

    // Track user in room
    if (!roomUsers.has(roomId)) roomUsers.set(roomId, new Map());
    roomUsers.get(roomId).set(socket.id, {
      socketId: socket.id,
      username: socket.username,
      role: socket.role,
    });

    console.log(`[Room] ${socket.username} (${socket.role}) joined: ${roomId}`);

    // Load persisted code and broadcast current user list
    const session = await Session.findOne({ roomId });
    if (session) {
      // Send saved code + language to the newly joined user only
      socket.emit("session_loaded", {
        code: session.code,
        language: session.language || "javascript",
      });
      if (session.chat && session.chat.length > 0) {
        socket.emit("chat_history", session.chat);
      }
    }

    // Broadcast updated user list to everyone in room
    io.to(roomId).emit("users_update", Array.from(roomUsers.get(roomId).values()));
  });

  // ── Code Change ────────────────────────────────────────────────────────────
  socket.on("code_change", async ({ roomId, code }) => {
    // Broadcast to others in the room (not back to sender)
    socket.to(roomId).emit("code_update", code);

    // Persist to MongoDB
    try {
      const now = Date.now();
      const shouldSaveHistory = !lastHistorySave[roomId] || now - lastHistorySave[roomId] > 3000;
        
      const update = { $set: { code, updatedAt: new Date() } };
      if (shouldSaveHistory) {
        update.$push = { history: { code, timestamp: new Date() } };
        lastHistorySave[roomId] = now;
      }

      await Session.findOneAndUpdate({ roomId }, update, { upsert: true });
    } catch (err) {
      console.error("[DB] Failed to save code:", err.message);
    }
  });

  // ── History Playback ───────────────────────────────────────────────────────
  socket.on("get_history", async ({ roomId }) => {
    try {
      const sess = await Session.findOne({ roomId });
      if (sess && sess.history) {
        socket.emit("history_data", sess.history);
      }
    } catch (err) {
      console.error("[DB] Failed to get history:", err.message);
    }
  });

  // ── Language Change ────────────────────────────────────────────────────────
  socket.on("language_change", async ({ roomId, language }) => {
    if (socket.role !== "Interviewer") return; // Only Interviewer can change
    // Broadcast language switch to all others in room
    socket.to(roomId).emit("language_update", language);

    try {
      await Session.findOneAndUpdate(
        { roomId },
        { language, updatedAt: new Date() },
        { upsert: true }
      );
    } catch (err) {
      console.error("[DB] Failed to save language:", err.message);
    }
  });

  // ── Cursor Tracking ────────────────────────────────────────────────────────
  socket.on("cursor_move", ({ roomId, position }) => {
    socket.to(roomId).emit("cursor_update", {
      socketId: socket.id,
      username: socket.username,
      position,
    });
  });

  // ── Chat ───────────────────────────────────────────────────────────────────
  socket.on("chat_message", async ({ roomId, text }) => {
    const message = { username: socket.username, text, timestamp: new Date() };
    io.to(roomId).emit("chat_message", message);

    try {
      await Session.findOneAndUpdate(
        { roomId },
        { $push: { chat: message } }
      );
    } catch (err) {
      console.error("[DB] Failed to save chat:", err.message);
    }
  });

  socket.on("typing", ({ roomId, username }) => {
    socket.to(roomId).emit("user_typing", { username });
  });

  socket.on("stop_typing", ({ roomId, username }) => {
    socket.to(roomId).emit("user_stop_typing", { username });
  });

  // ── WebRTC Signaling ───────────────────────────────────────────────────────
  socket.on("video_ready", ({ roomId }) => {
    socket.to(roomId).emit("user_video_ready", socket.id);
  });

  socket.on("webrtc_offer", ({ offer, target }) => {
    socket.to(target).emit("webrtc_offer", { sender: socket.id, offer });
  });

  socket.on("webrtc_answer", ({ answer, target }) => {
    socket.to(target).emit("webrtc_answer", { sender: socket.id, answer });
  });

  socket.on("webrtc_ice", ({ candidate, target }) => {
    socket.to(target).emit("webrtc_ice", { sender: socket.id, candidate });
  });

  // ── Timer & Session Control ────────────────────────────────────────────────
  socket.on("start_timer", ({ roomId, durationSeconds }) => {
    if (socket.role === "Interviewer") {
      io.to(roomId).emit("timer_started", durationSeconds);
    }
  });

  socket.on("end_session", ({ roomId }) => {
    if (socket.role === "Interviewer") {
      io.to(roomId).emit("session_ended");
    }
  });

  // ── Disconnect ─────────────────────────────────────────────────────────────
  socket.on("disconnect", () => {
    const roomId = socket.currentRoom;
    if (roomId && roomUsers.has(roomId)) {
      roomUsers.get(roomId).delete(socket.id);
      const remaining = Array.from(roomUsers.get(roomId).values());
      io.to(roomId).emit("users_update", remaining);
      if (remaining.length === 0) roomUsers.delete(roomId);
    }
    console.log(`[Socket] Disconnected: ${socket.id}`);
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});