/**
 * AITabs Component
 * Placeholder for the simulated AI evaluation results
 */
export default function AIPanel({ evaluation }) {
  if (!evaluation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 h-full bg-[#f5f5f5] text-center">
        <svg className="w-10 h-10 text-[#e5e7eb] mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <p className="text-sm font-medium text-[#1f2937] mb-1">AI Evaluator</p>
        <p className="text-xs text-[#9ca3af]">Click 'Evaluate Code' to receive an automated review.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f5f5f5] p-5 overflow-y-auto">
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 mb-4 shadow-sm">
        <h3 className="text-xs font-semibold text-[#9ca3af] uppercase tracking-wider mb-3">Overall Score</h3>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-[#1f2937] leading-none">{evaluation.score}</span>
          <span className="text-sm font-medium text-[#9ca3af] mb-0.5">/ 100</span>
        </div>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 mb-4 shadow-sm">
        <h3 className="text-xs font-semibold text-[#9ca3af] uppercase tracking-wider mb-2">Time Complexity</h3>
        <div className="inline-block px-3 py-1 bg-purple-50 text-purple-700 font-mono text-sm font-bold rounded border border-purple-200">
          {evaluation.timeComplexity}
        </div>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 shadow-sm">
        <h3 className="text-xs font-semibold text-[#9ca3af] uppercase tracking-wider mb-2">Feedback</h3>
        <p className="text-sm text-[#1f2937] leading-relaxed">
          {evaluation.feedback}
        </p>
      </div>
    </div>
  );
}
