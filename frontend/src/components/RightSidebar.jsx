import { useState } from "react";
import OutputPanel from "./OutputPanel";
import ChatPanel from "./ChatPanel";
import AIPanel from "./AIPanel";

export default function RightSidebar({ 
  output, status, isRunning, onClearOutput,
  chatMessages, onSendMessage, username,
  aiEvaluation, onEvaluateAI, isEvaluating,
  typingUsers, onTyping
}) {
  const [activeTab, setActiveTab] = useState("output");

  return (
    <aside className="w-80 shrink-0 flex flex-col border-l border-[#e5e7eb] bg-[#f5f5f5]">
      {/* Tabs */}
      <div className="h-12 flex items-center justify-between px-2 border-b border-[#e5e7eb] bg-white shrink-0">
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setActiveTab("output")}
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${activeTab === "output" ? "bg-gray-100 text-black" : "text-gray-500 hover:text-black hover:bg-gray-50"}`}
          >
            Output
          </button>
          <button 
            onClick={() => setActiveTab("chat")}
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${activeTab === "chat" ? "bg-gray-100 text-black" : "text-gray-500 hover:text-black hover:bg-gray-50"}`}
          >
            Chat
          </button>
          <button 
            onClick={() => setActiveTab("ai")}
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${activeTab === "ai" ? "bg-purple-100 text-purple-700" : "text-purple-600 hover:bg-purple-50"}`}
          >
            AI Eval
          </button>
        </div>
        
        {/* Dynamic Action Button */}
        {activeTab === "output" && (
          <button onClick={onClearOutput} className="text-[10px] font-medium text-[#9ca3af] hover:text-[#1f2937] px-2 shadow-sm border border-transparent hover:border-gray-200 rounded">
            Clear
          </button>
        )}
        {activeTab === "ai" && (
          <button 
            onClick={onEvaluateAI} 
            disabled={isEvaluating}
            className={`text-[10px] font-medium px-2 py-1.5 rounded bg-black text-white shadow-sm transition-opacity ${isEvaluating ? "opacity-50" : "hover:bg-gray-800"}`}
          >
            {isEvaluating ? "Analyzing..." : "Run AI"}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 relative overflow-hidden">
        <div className={`absolute inset-0 flex flex-col transition-opacity duration-200 ${activeTab === "output" ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"}`}>
          <OutputPanel output={output} status={status} isRunning={isRunning} />
        </div>
        <div className={`absolute inset-0 flex flex-col transition-opacity duration-200 ${activeTab === "chat" ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"}`}>
          <ChatPanel 
            messages={chatMessages} 
            onSendMessage={onSendMessage} 
            username={username}
            typingUsers={typingUsers}
            onTyping={onTyping}
          />
        </div>
        <div className={`absolute inset-0 flex flex-col transition-opacity duration-200 ${activeTab === "ai" ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"}`}>
          <AIPanel evaluation={aiEvaluation} />
        </div>
      </div>
    </aside>
  );
}
