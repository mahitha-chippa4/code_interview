import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function EndSessionModal({ role }) {
  const navigate = useNavigate();
  const [score, setScore] = useState("");
  const [summary, setSummary] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleLeave = () => {
    navigate("/");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl border border-[#e5e7eb] w-full max-w-md overflow-hidden animate-fade-in">
        <div className="p-6 text-center border-b border-[#e5e7eb] bg-[#fdfdfd]">
          <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center mx-auto mb-4">
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[#1f2937] mb-1">Session Ended</h2>
          <p className="text-sm text-[#6b7280]">
            The interview timer has finished.
          </p>
        </div>

        <div className="p-6 bg-white">
          {role === "Interviewer" ? (
            submitted ? (
              <div className="text-center py-6">
                <h3 className="text-lg font-medium text-[#1f2937] mb-2">Feedback Submitted</h3>
                <p className="text-sm text-[#6b7280] mb-6">Your evaluation has been recorded securely.</p>
                <button onClick={handleLeave} className="btn-primary w-full">Return Home</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#374151] mb-1">Candidate Score (0-100)</label>
                  <input 
                    type="number" 
                    min="0" max="100" 
                    required 
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="w-full px-3 py-2 border border-[#d1d5db] rounded-md focus:ring-black focus:border-black text-sm"
                    placeholder="e.g. 85"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#374151] mb-1">Interview Summary</label>
                  <textarea 
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    rows={4} 
                    className="w-full px-3 py-2 border border-[#d1d5db] rounded-md focus:ring-black focus:border-black text-sm resize-none"
                    placeholder="Strengths, weaknesses, final verdict..."
                  />
                </div>
                <div className="pt-2 flex gap-3">
                  <button type="button" onClick={handleLeave} className="flex-1 py-2 px-4 border border-[#d1d5db] text-[#374151] rounded-md text-sm font-medium hover:bg-gray-50 transition-colors">
                    Skip
                  </button>
                  <button type="submit" className="flex-1 py-2 px-4 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors">
                    Submit Feedback
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="text-center py-6">
              <h3 className="text-lg font-medium text-[#1f2937] mb-2">Thank you for participating</h3>
              <p className="text-sm text-[#6b7280] mb-8">Your interviewer has ended the collaborative session. We will get back to you shortly with the next steps.</p>
              <button onClick={handleLeave} className="btn-primary w-full">Return Home</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
