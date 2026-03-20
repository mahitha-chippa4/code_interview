// ─── socket.js ──────────────────────────────────────────────────────────────
// Single shared Socket.IO instance for the entire app
import { io } from "socket.io-client";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export const socket = io(BACKEND_URL, {
  transports: ["websocket", "polling"],
  autoConnect: true,
});

export default socket;
