import { useState, useRef, useEffect } from "react";

export default function ChatPanel({ messages, onSendMessage, username, typingUsers = [], onTyping }) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom on new message
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    onSendMessage(newMessage.trim());
    setNewMessage("");
    if (onTyping) {
      clearTimeout(typingTimeoutRef.current);
      onTyping(false);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    if (onTyping) {
      onTyping(true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 2000);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f5f5f5] overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-xs text-center text-[#9ca3af] mt-10">No messages yet. Say hi!</p>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.username === username;
            return (
              <div key={i} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                {!isMe && <span className="text-[10px] text-[#9ca3af] mb-0.5 ml-1">{msg.username}</span>}
                <div className={`px-3 py-2 rounded-lg text-sm max-w-[85%] break-words ${isMe ? "bg-black text-white" : "bg-white border border-[#e5e7eb] text-[#1f2937]"}`}>
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {typingUsers && typingUsers.length > 0 && (
        <div className="px-4 py-1.5 bg-white text-[11px] text-[#9ca3af] italic flex items-center gap-1.5 border-t border-[#e5e7eb] shrink-0">
          <div className="flex gap-0.5">
            <span className="w-1 h-1 bg-[#9ca3af] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1 h-1 bg-[#9ca3af] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1 h-1 bg-[#9ca3af] rounded-full animate-bounce"></span>
          </div>
          {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#e5e7eb] flex items-center gap-2 shrink-0">
        <input 
          value={newMessage} 
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="flex-1 text-sm px-3 py-1.5 rounded-md border border-[#e5e7eb] outline-none focus:ring-1 focus:ring-black bg-[#f5f5f5]"
        />
        <button type="submit" disabled={!newMessage.trim()} className="bg-black text-white px-3 py-1.5 text-sm rounded-md font-medium disabled:opacity-50">
          Send
        </button>
      </form>
    </div>
  );
}
