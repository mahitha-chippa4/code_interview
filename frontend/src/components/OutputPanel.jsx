/**
 * OutputPanel Component
 * - Terminal-like output display
 * - Uses VT323 pixel font for output text
 * - Shows execution status + output
 * - Has a clear button
 */
export default function OutputPanel({ output, status, isRunning }) {
  const isEmpty = !output && !isRunning;

  const statusColor =
    status === "Accepted"
      ? "text-green-500"
      : status === "Error" || status?.includes("Error") || status?.includes("Runtime")
      ? "text-red-400"
      : status
      ? "text-yellow-400"
      : "text-[#9ca3af]";

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f5f5f5] overflow-hidden">

      {/* Status */}
      {status && (
        <div className="px-4 py-1.5 border-b border-[#e5e7eb] bg-white flex items-center gap-2">
          <span className="text-[10px] uppercase font-semibold tracking-wider text-[#9ca3af]">
            Status
          </span>
          <span className={`text-xs font-semibold terminal-font ${statusColor}`}>
            {status}
          </span>
        </div>
      )}

      {/* Output body */}
      <div className="flex-1 overflow-y-auto p-4">
        {isRunning ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            {/* Animated lines */}
            <div className="space-y-1.5 w-full">
              {[0.2, 0.5, 0.8, 0.35, 0.6].map((w, i) => (
                <div
                  key={i}
                  className="h-3 bg-gray-200 rounded animate-pulse"
                  style={{ width: `${w * 100}%`, animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
            <p className="text-xs text-[#9ca3af] terminal-font">Executing…</p>
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-center">
            <svg
              className="w-8 h-8 text-[#e5e7eb]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor" strokeWidth="1.5"
            >
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <p className="text-xs text-[#9ca3af]">
              Run code to see output here.
            </p>
          </div>
        ) : (
          <pre className="terminal-font text-[#1f2937] whitespace-pre-wrap break-words output-fade">
            {output}
          </pre>
        )}
      </div>
    </div>
  );
}
