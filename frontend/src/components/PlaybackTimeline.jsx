export default function PlaybackTimeline({ history, currentIndex, onChangeIndex, onClose }) {
  if (!history || history.length === 0) {
    return (
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-40 bg-white shadow-xl rounded-full px-6 py-3 border border-[#e5e7eb] flex items-center gap-4 animate-fade-in">
        <span className="text-sm font-medium text-gray-500">No history available yet. Try typing something first!</span>
        <button onClick={onClose} className="text-gray-400 hover:text-black font-semibold text-xs">Close</button>
      </div>
    );
  }

  const currentSnapshot = history[currentIndex];
  const dateStr = currentSnapshot?.timestamp ? new Date(currentSnapshot.timestamp).toLocaleTimeString() : "";

  return (
    <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-40 bg-white shadow-2xl rounded-2xl px-6 py-4 border border-[#e5e7eb] w-[500px] flex flex-col gap-3 animate-fade-in">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <svg className="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          Code Playback
        </h3>
        <button onClick={onClose} className="text-gray-400 hover:text-red-500">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      
      <div className="flex items-center gap-4 text-sm font-mono text-gray-600">
        <input 
          type="range" 
          min="0" 
          max={history.length - 1} 
          value={currentIndex}
          onChange={(e) => onChangeIndex(parseInt(e.target.value))}
          className="flex-1 accent-purple-600 cursor-pointer"
        />
        <span className="w-20 text-right font-semibold text-[#1f2937]">{dateStr}</span>
      </div>
      
      <div className="text-[10px] text-gray-400 uppercase tracking-widest text-center mt-1">
        Snapshot {currentIndex + 1} of {history.length}
      </div>
    </div>
  );
}
