import { useState } from "react";
import { LANGUAGES } from "../constants";

/**
 * TopBar Component
 * - Shows room ID with copy button
 * - Language selector
 * - Run Code button (with loading state)
 * - Connected users pills
 */
export default function TopBar({
  roomId,
  language,
  setLanguage,
  onRun,
  isRunning,
  connectedUsers,
  role,
  timeLeft,
  onStartTimer,
  onEndSession,
  isVideoActive,
  onToggleVideo,
  isPlaybackMode,
  onTogglePlayback
}) {
  const [copied, setCopied] = useState(false);

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-[#e5e7eb] bg-white shrink-0">
      {/* Left: Room info */}
      <div className="flex items-center gap-3">
        {/* Live indicator */}
        <span className="flex items-center gap-1.5">
          <span className="status-dot w-2 h-2 rounded-full bg-green-400 inline-block" />
          <span className="text-xs text-[#9ca3af]">Live</span>
        </span>

        {/* Room ID */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-[#9ca3af]">Room:</span>
          <button
            onClick={copyRoomId}
            className="text-xs font-mono font-semibold text-[#1f2937] hover:text-black bg-[#f5f5f5] border border-[#e5e7eb] px-2 py-0.5 rounded hover:bg-[#efefef] transition-colors"
            title="Click to copy"
          >
            {roomId || "—"}
          </button>
          {copied && (
            <span className="text-[10px] text-green-600 font-medium">Copied!</span>
          )}
        </div>

        {/* Role badge */}
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
            role === "Interviewer"
              ? "bg-purple-50 text-purple-700 border border-purple-200"
              : "bg-blue-50 text-blue-700 border border-blue-200"
          }`}
        >
          {role}
        </span>
      </div>

      {/* Center: Language selector */}
      <div className="flex items-center gap-2">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="text-xs font-medium bg-[#f5f5f5] border border-[#e5e7eb] text-[#1f2937] px-3 py-1.5 rounded-md outline-none cursor-pointer hover:bg-[#efefef] transition-colors"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      {/* Right: Timer + Users + Run button */}
      <div className="flex items-center gap-3">
        {/* Timer */}
        {timeLeft !== null && timeLeft > 0 ? (
          <div className="flex items-center gap-2 bg-red-50 px-2 py-1 rounded border border-red-100">
            <svg className="w-3.5 h-3.5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span className="text-xs font-bold text-red-500 font-mono tracking-wider">
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
            </span>
            {role === "Interviewer" && (
              <button onClick={onEndSession} className="text-[10px] uppercase font-bold text-red-600 hover:text-red-800 ml-1">
                Stop
              </button>
            )}
          </div>
        ) : role === "Interviewer" ? (
          <button
            onClick={() => onStartTimer(45)}
            className="text-[11px] font-semibold px-2 py-1 bg-[#f5f5f5] border border-[#e5e7eb] rounded hover:bg-[#efefef] transition-colors text-[#1f2937]"
          >
            ⏱️ 45m Timer
          </button>
        ) : null}

        {/* Connected users */}
        {connectedUsers.length > 0 && (
          <div className="flex items-center gap-1">
            {connectedUsers.slice(0, 4).map((user, i) => (
              <div
                key={user.socketId || i}
                title={`${user.username} (${user.role})`}
                className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold -ml-1 first:ml-0 border-2 border-white"
              >
                {user.username.charAt(0).toUpperCase()}
              </div>
            ))}
            {connectedUsers.length > 4 && (
              <span className="text-xs text-[#9ca3af] ml-0.5">
                +{connectedUsers.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Video Call Toggle */}
        <button
          onClick={onToggleVideo}
          className={`text-[11px] font-semibold px-2 py-1.5 rounded transition-colors flex items-center gap-1 border ${
            isVideoActive 
              ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100" 
              : "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
          }`}
        >
          {isVideoActive ? (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          ) : (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
          )}
          {isVideoActive ? "End Video" : "Join Video Call"}
        </button>

        {/* Playback Toggle */}
        <button
          onClick={onTogglePlayback}
          className={`text-[11px] font-semibold px-2 py-1.5 rounded transition-colors flex items-center gap-1 border ${
            isPlaybackMode 
              ? "bg-purple-100 text-purple-700 border-purple-300 hover:bg-purple-200" 
              : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
          }`}
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          {isPlaybackMode ? "Exit Playback" : "History"}
        </button>

        {/* Run Code */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className={`btn-primary flex items-center gap-1.5 ${
            isRunning ? "opacity-60 cursor-not-allowed" : ""
          }`}
        >
          {isRunning ? (
            <>
              <svg
                className="w-3 h-3 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12" cy="12" r="10"
                  stroke="currentColor" strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              Running…
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              Run Code
            </>
          )}
        </button>
      </div>
    </header>
  );
}
