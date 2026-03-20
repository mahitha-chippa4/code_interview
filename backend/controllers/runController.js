const axios = require("axios");

// Judge0 language IDs mapping
const LANGUAGE_IDS = {
  javascript: 63,   // Node.js
  python:     71,   // Python 3
  cpp:        54,   // C++ (g++)
  java:       62,   // Java
  typescript: 74,   // TypeScript
  go:         60,   // Go
  rust:       73,   // Rust
  c:          50,   // C (gcc)
};

const JUDGE0_BASE = "https://ce.judge0.com";

/**
 * POST /run
 * Body: { code: string, language: string }
 * Returns: { output: string, status: string }
 */
const runCode = async (req, res) => {
  const { code, language = "javascript" } = req.body;

  if (!code || code.trim() === "") {
    return res.json({ output: "⚠ No code provided.", status: "Error" });
  }

  const languageId = LANGUAGE_IDS[language] || LANGUAGE_IDS.javascript;

  try {
    // Step 1: Submit code to Judge0
    const submission = await axios.post(
      `${JUDGE0_BASE}/submissions?base64_encoded=false&wait=false`,
      {
        source_code: code,
        language_id: languageId,
        stdin: "",
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      }
    );

    const token = submission.data.token;
    if (!token) throw new Error("No token returned from Judge0");

    // Step 2: Poll for result (max 10 seconds)
    let result;
    for (let i = 0; i < 10; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      const response = await axios.get(
        `${JUDGE0_BASE}/submissions/${token}?base64_encoded=false`,
        { timeout: 10000 }
      );
      result = response.data;
      // Status IDs 1 & 2 = In Queue / Processing
      if (result.status && result.status.id > 2) break;
    }

    const statusDesc = result?.status?.description || "Unknown";
    const output =
      result?.stdout ||
      result?.stderr ||
      result?.compile_output ||
      result?.message ||
      "No output.";

    res.json({ output: output.trim(), status: statusDesc });
  } catch (error) {
    console.error("[Judge0] Error:", error.message);
    res.json({
      output: `Execution error: ${error.message}`,
      status: "Error",
    });
  }
};

/**
 * POST /evaluate
 * Body: { code: string, language: string }
 * Returns: { score: number, timeComplexity: string, feedback: string }
 */
const evaluateCode = async (req, res) => {
  const { code } = req.body;
  
  if (!code || code.trim() === "") {
    return res.json({ score: 0, timeComplexity: "Unknown", feedback: "Please write some code first." });
  }

  // Very basic simulation of AI evaluation
  let timeComplexity = "O(N)";
  let score = 85;
  let feedback = "Good implementation. Consider edge cases and input validation.";

  if (code.includes("for") && code.includes("while")) {
    timeComplexity = "O(N^2)";
    score = 70;
    feedback = "Nested loops detected. This could be optimized to improve performance.";
  } else if (!code.includes("for") && !code.includes("while") && !code.includes("map")) {
    timeComplexity = "O(1)";
    score = 95;
    feedback = "Excellent! Constant or optimal time complexity achieved.";
  }

  // Simulate AI delay
  await new Promise((r) => setTimeout(r, 1500));

  res.json({ score, timeComplexity, feedback });
};

module.exports = { runCode, evaluateCode };
