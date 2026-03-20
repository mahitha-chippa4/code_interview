import { useState } from "react";
import { ROLES } from "../constants";

/**
 * Sidebar Component
 * - Lists existing rooms fetched from backend
 * - "+ New Room" button
 * - User role selector (Interviewer / Candidate)
 * - Username input
 */
export default function Sidebar({
  rooms,
  currentRoom,
  onRoomSelect,
  onNewRoom,
  username,
  setUsername,
  role,
  setRole,
}) {
  const [nameEdit, setNameEdit] = useState(false);
  const [draftName, setDraftName] = useState(username);

  const commitName = () => {
    if (draftName.trim()) setUsername(draftName.trim());
    setNameEdit(false);
  };

  return (
    <aside className="w-56 shrink-0 h-full flex flex-col border-r border-[#e5e7eb] bg-[#f5f5f5]">
      {/* ── Brand ─────────────────────────────────────────────────────── */}
      <div className="px-4 pt-5 pb-4 border-b border-[#e5e7eb]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-black flex items-center justify-center">
            <span className="text-white text-xs font-bold">CI</span>
          </div>
          <span className="text-sm font-semibold text-[#1f2937]">CodeInterview</span>
        </div>
      </div>

      {/* ── Identity ───────────────────────────────────────────────────── */}
      <div className="px-3 py-3 border-b border-[#e5e7eb] space-y-2">
        {/* Username */}
        {nameEdit ? (
          <input
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => e.key === "Enter" && commitName()}
            className="w-full text-xs px-2 py-1 rounded border border-[#e5e7eb] bg-white outline-none focus:ring-1 focus:ring-black"
            placeholder="Your name"
          />
        ) : (
          <button
            onClick={() => { setDraftName(username); setNameEdit(true); }}
            className="w-full text-left text-xs text-[#1f2937] hover:bg-[#efefef] px-2 py-1 rounded flex items-center gap-2"
          >
            <span className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0">
              {username.charAt(0).toUpperCase()}
            </span>
            <span className="truncate">{username}</span>
          </button>
        )}

        {/* Role selector */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full text-xs px-2 py-1.5 rounded border border-[#e5e7eb] bg-white text-[#1f2937] outline-none cursor-pointer"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* ── Rooms List ─────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto py-2">
        <div className="px-4 pb-1">
          <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">
            Rooms
          </span>
        </div>

        {rooms.length === 0 ? (
          <p className="px-4 py-2 text-xs text-[#9ca3af]">No rooms yet</p>
        ) : (
          <ul>
            {rooms.map((room) => (
              <li key={room.roomId}>
                <button
                  onClick={() => onRoomSelect(room.roomId)}
                  className={`sidebar-item w-full text-left px-4 py-1.5 text-sm text-[#1f2937] truncate ${
                    currentRoom === room.roomId ? "active" : ""
                  }`}
                >
                  <span className="mr-2 text-[#9ca3af]">#</span>
                  {room.roomId}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── New Room Button ────────────────────────────────────────────── */}
      <div className="p-3 border-t border-[#e5e7eb]">
        <button
          onClick={onNewRoom}
          className="btn-primary w-full flex items-center justify-center gap-1"
        >
          <span className="text-lg leading-none">+</span>
          <span>New Room</span>
        </button>
      </div>
    </aside>
  );
}
