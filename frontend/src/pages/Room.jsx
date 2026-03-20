import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import { toast } from "react-toastify";

import socket from "../socket";
import { DEFAULT_CODE, BACKEND_URL } from "../constants";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import CodeEditor from "../components/CodeEditor";
import RightSidebar from "../components/RightSidebar";
import EndSessionModal from "../components/EndSessionModal";
import VideoCall from "../components/VideoCall";
import PlaybackTimeline from "../components/PlaybackTimeline";

export default function Room() {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // If someone navigates directly to /room/123 without state, they are Guest Candidate
  const [username, setUsername] = useState(location.state?.username || "Guest-" + uuidv4().slice(0, 4));
  const [role, setRole] = useState(location.state?.role || "Candidate");
  const [isWaiting, setIsWaiting] = useState(location.state?.role === "Candidate" || role === "Candidate");

  // Editor state
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE["javascript"]);

  // Output state
  const [output, setOutput] = useState("");
  const [execStatus, setExecStatus] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  // Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);

  // AI state
  const [aiEvaluation, setAiEvaluation] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Cursors
  const [remoteCursors, setRemoteCursors] = useState({});

  // Timer
  const [timeLeft, setTimeLeft] = useState(null);
  const [sessionEnded, setSessionEnded] = useState(false);

  // Video
  const [showVideoCall, setShowVideoCall] = useState(false);

  // Playback
  const [isPlaybackMode, setIsPlaybackMode] = useState(false);
  const [playbackHistory, setPlaybackHistory] = useState([]);
  const [playbackIndex, setPlaybackIndex] = useState(0);

  // Sidebar
  const [rooms, setRooms] = useState([]);

  // Connected users in current room
  const [connectedUsers, setConnectedUsers] = useState([]);

  // Ref to avoid emitting back what we just received
  const isRemoteUpdate = useRef(false);

  // ─── Socket listeners ──────────────────────────────────────────────────────
  useEffect(() => {
    // Determine join mechanism based on role
    if (role === "Candidate") {
      socket.emit("join_request", { roomId, username, role });
    } else {
      socket.emit("join_room", { roomId, username, role });
    }

    socket.on("code_update", (newCode) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
    });

    socket.on("session_loaded", ({ code: savedCode, language: savedLang }) => {
      setCode(savedCode || DEFAULT_CODE[savedLang] || "");
      setLanguage(savedLang || "javascript");
    });

    socket.on("language_update", (newLang) => {
      setLanguage(newLang);
      setCode(DEFAULT_CODE[newLang] || "");
      toast.info(`Language changed to ${newLang}`);
    });

    socket.on("users_update", (users) => {
      setConnectedUsers(users);
      setRemoteCursors(prev => {
        const activeIds = new Set(users.map(u => u.socketId));
        const updated = { ...prev };
        for (const id in updated) {
          if (!activeIds.has(id)) delete updated[id];
        }
        return updated;
      });
    });

    socket.on("cursor_update", ({ socketId, username, position }) => {
      setRemoteCursors((prev) => ({ ...prev, [socketId]: { username, position } }));
    });

    socket.on("timer_started", (durationSecs) => {
      setTimeLeft(durationSecs);
    });

    socket.on("session_ended", () => {
      setTimeLeft(0);
      setSessionEnded(true);
      toast.warning("The session has been ended.");
    });

    socket.on("chat_message", (msg) => {
      setChatMessages((prev) => [...prev, msg]);
    });

    socket.on("join_approved", ({ roomId: approvedRoomId }) => {
      setIsWaiting(false);
      socket.emit("join_room", { roomId: approvedRoomId, username, role });
      toast.success("Host admitted you!");
    });

    socket.on("join_denied", () => {
      navigate("/");
      toast.error("Host denied your entry.");
    });

    socket.on("candidate_waiting", ({ socketId, username: candName }) => {
      if (role === "Interviewer") {
        const toastId = toast(
          <div>
            <p className="text-sm font-semibold text-gray-800">{candName} is in the waiting room.</p>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={() => {
                  socket.emit("admit_candidate", { socketId, roomId });
                  toast.dismiss(toastId);
                }} 
                className="px-3 py-1 bg-black text-white rounded text-xs"
              >
                Admit
              </button>
              <button 
                onClick={() => {
                  socket.emit("deny_candidate", { socketId });
                  toast.dismiss(toastId);
                }} 
                className="px-3 py-1 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded text-xs"
              >
                Deny
              </button>
            </div>
          </div>,
          { autoClose: false, closeOnClick: false }
        );
      }
    });

    socket.on("chat_history", (history) => {
      setChatMessages(history);
    });

    socket.on("user_typing", ({ username: typingUsername }) => {
      if (typingUsername !== username) {
        setTypingUsers((prev) => Array.from(new Set([...prev, typingUsername])));
      }
    });

    socket.on("user_stop_typing", ({ username: stopUsername }) => {
      setTypingUsers((prev) => prev.filter(u => u !== stopUsername));
    });

    socket.on("history_data", (history) => {
      setPlaybackHistory(history);
      setPlaybackIndex(history.length > 0 ? history.length - 1 : 0);
      setIsPlaybackMode(true);
      if (history.length > 0) {
        setCode(history[history.length - 1].code);
      } else {
        toast.info("No code history yet.");
      }
    });

    return () => {
      socket.off("code_update");
      socket.off("session_loaded");
      socket.off("language_update");
      socket.off("users_update");
      socket.off("chat_message");
      socket.off("chat_history");
      socket.off("user_typing");
      socket.off("user_stop_typing");
      socket.off("cursor_update");
      socket.off("timer_started");
      socket.off("session_ended");
      socket.off("join_approved");
      socket.off("join_denied");
      socket.off("candidate_waiting");
      socket.off("history_data");
    };
  }, [roomId, username, role, navigate]);

  // ─── Timer Countdown ───────────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (role === "Interviewer") {
            socket.emit("end_session", { roomId });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft, role, roomId]);

  // ─── Fetch all rooms for sidebar ───────────────────────────────────────────
  const fetchRooms = useCallback(async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/sessions`);
      setRooms(res.data);
    } catch (_) {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // ─── Switch to a different room via sidebar ────────────────────────────────
  const handleRoomSelect = useCallback((newRoomId) => {
    if (newRoomId === roomId) return;
    navigate(`/room/${newRoomId}`, { state: { username, role } });
  }, [roomId, username, role, navigate]);

  // ─── Create new room ───────────────────────────────────────────────────────
  const handleNewRoom = useCallback(() => {
    const newId = uuidv4().slice(0, 8);
    navigate(`/room/${newId}`, { state: { username, role } });
  }, [username, role, navigate]);

  // ─── Code change handler ───────────────────────────────────────────────────
  const handleCodeChange = useCallback((value) => {
    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }
    setCode(value);
    socket.emit("code_change", { roomId, code: value });
  }, [roomId]);

  // ─── Cursor change handler ─────────────────────────────────────────────────
  const handleCursorChange = useCallback((position) => {
    socket.emit("cursor_move", { roomId, position });
  }, [roomId]);

  // ─── Language change handler ───────────────────────────────────────────────
  const handleLanguageChange = useCallback((newLang) => {
    if (role !== "Interviewer") {
      toast.error("Only Interviewers can change the language.");
      return;
    }
    setLanguage(newLang);
    const starter = DEFAULT_CODE[newLang] || "";
    setCode(starter);
    socket.emit("language_change", { roomId, language: newLang });
    socket.emit("code_change", { roomId, code: starter });
  }, [roomId, role]);

  // ─── Run Code via backend /run endpoint ───────────────────────────────────
  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setOutput("");
    setExecStatus("");

    toast.info("Executing code...");

    try {
      const res = await axios.post(`${BACKEND_URL}/run`, { code, language });
      setOutput(res.data.output || "No output.");
      setExecStatus(res.data.status || "Done");
      
      if (res.data.status === "Accepted" || res.data.status === "Done") {
        toast.success("Execution completed");
      } else {
        toast.warning(`Status: ${res.data.status}`);
      }
    } catch (err) {
      setOutput(`Error: ${err.message}`);
      setExecStatus("Error");
      toast.error("Execution failed");
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, code, language]);

  // ─── Chat ──────────────────────────────────────────────────────────────────
  const handleSendMessage = useCallback((text) => {
    socket.emit("chat_message", { roomId, text });
  }, [roomId]);

  const handleTyping = useCallback((isTyping) => {
    if (isTyping) {
      socket.emit("typing", { roomId, username });
    } else {
      socket.emit("stop_typing", { roomId, username });
    }
  }, [roomId, username]);

  // ─── Playback ──────────────────────────────────────────────────────────────
  const togglePlaybackMode = useCallback(() => {
    if (isPlaybackMode) {
      setIsPlaybackMode(false);
      // Re-trigger session_loaded to get the latest live code
      socket.emit("join_room", { roomId, username, role }); 
    } else {
      socket.emit("get_history", { roomId });
    }
  }, [isPlaybackMode, roomId, username, role]);

  const handlePlaybackIndexChange = useCallback((index) => {
    setPlaybackIndex(index);
    if (playbackHistory[index]) {
      setCode(playbackHistory[index].code);
    }
  }, [playbackHistory]);

  // ─── AI Evaluation ─────────────────────────────────────────────────────────
  const handleEvaluateAI = useCallback(async () => {
    if (isEvaluating) return;
    setIsEvaluating(true);
    toast.info("AI is analyzing the code...");
    try {
      const res = await axios.post(`${BACKEND_URL}/run/evaluate`, { code, language });
      setAiEvaluation(res.data);
      toast.success("AI Evaluation complete!");
    } catch (err) {
      toast.error("AI Evaluation failed.");
    } finally {
      setIsEvaluating(false);
    }
  }, [code, language, isEvaluating]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white font-sans">
      <Sidebar
        rooms={rooms}
        currentRoom={roomId}
        onRoomSelect={handleRoomSelect}
        onNewRoom={handleNewRoom}
        username={username}
        setUsername={setUsername}
        role={role}
        setRole={setRole}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        <TopBar
          roomId={roomId}
          language={language}
          setLanguage={handleLanguageChange}
          onRun={handleRun}
          isRunning={isRunning}
          connectedUsers={connectedUsers}
          role={role}
          timeLeft={timeLeft}
          onStartTimer={(mins) => socket.emit("start_timer", { roomId, durationSeconds: mins * 60 })}
          onEndSession={() => socket.emit("end_session", { roomId })}
          isVideoActive={showVideoCall}
          onToggleVideo={() => setShowVideoCall(prev => !prev)}
          isPlaybackMode={isPlaybackMode}
          onTogglePlayback={togglePlaybackMode}
        />

        <CodeEditor
          code={code}
          onChange={handleCodeChange}
          language={language}
          remoteCursors={remoteCursors}
          onCursorChange={handleCursorChange}
          readOnly={isPlaybackMode}
        />
      </div>

      <RightSidebar
        output={output}
        status={execStatus}
        isRunning={isRunning}
        onClearOutput={() => { setOutput(""); setExecStatus(""); }}
        chatMessages={chatMessages}
        onSendMessage={handleSendMessage}
        username={username}
        aiEvaluation={aiEvaluation}
        onEvaluateAI={handleEvaluateAI}
        isEvaluating={isEvaluating}
        typingUsers={typingUsers}
        onTyping={handleTyping}
      />

      {isWaiting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden text-center p-8 animate-fade-in">
            <div className="w-12 h-12 rounded-full border-4 border-gray-100 border-t-black animate-spin mx-auto mb-4"></div>
            <h2 className="text-lg font-bold text-[#1f2937] mb-2">Waiting Room</h2>
            <p className="text-sm text-[#6b7280]">
              Please wait until the interviewer admits you into the session...
            </p>
          </div>
        </div>
      )}

      {showVideoCall && (
        <VideoCall 
          roomId={roomId} 
          myId={socket.id} 
          onClose={() => setShowVideoCall(false)} 
        />
      )}

      {isPlaybackMode && (
        <PlaybackTimeline
          history={playbackHistory}
          currentIndex={playbackIndex}
          onChangeIndex={handlePlaybackIndexChange}
          onClose={togglePlaybackMode}
        />
      )}

      {sessionEnded && <EndSessionModal role={role} />}
    </div>
  );
}
