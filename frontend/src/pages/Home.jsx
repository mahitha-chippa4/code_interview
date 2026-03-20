import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("User");
  const [role, setRole] = useState("Candidate");
  
  const navigate = useNavigate();

  const handleJoin = () => {
    const id = roomId.trim() || uuidv4().slice(0, 8);
    navigate(`/room/${id}`, { state: { username, role } });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f5f5f5] items-center justify-center font-sans">
      <div className="w-full max-w-sm mx-4 rounded-xl border border-[#e5e7eb] bg-white shadow-sm p-8">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center">
            <span className="text-white text-sm font-bold">CI</span>
          </div>
          <div>
            <h1 className="text-base font-semibold text-[#1f2937]">CodeInterview</h1>
            <p className="text-[11px] text-[#9ca3af]">Collaborative coding sessions</p>
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#1f2937] mb-1">
              Your Name
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              placeholder="e.g. Alex"
              className="w-full text-sm px-3 py-2 rounded-md border border-[#e5e7eb] outline-none focus:ring-1 focus:ring-black bg-[#f5f5f5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1f2937] mb-1">
              Room ID <span className="text-[#9ca3af] font-normal">(leave blank to create new)</span>
            </label>
            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              placeholder="e.g. abc12345"
              className="w-full text-sm font-mono px-3 py-2 rounded-md border border-[#e5e7eb] outline-none focus:ring-1 focus:ring-black bg-[#f5f5f5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1f2937] mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-md border border-[#e5e7eb] outline-none focus:ring-1 focus:ring-black bg-[#f5f5f5] cursor-pointer"
            >
              <option value="Interviewer">Interviewer</option>
              <option value="Candidate">Candidate</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleJoin}
          className="btn-primary w-full mt-5"
        >
          Join Session →
        </button>

        <p className="text-center text-[11px] text-[#9ca3af] mt-4">
          Share the Room ID with others to collaborate in real time.
        </p>
      </div>
    </div>
  );
}
