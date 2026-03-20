const express = require("express");
const router = express.Router();
const { runCode, evaluateCode } = require("../controllers/runController");

// POST /run — execute code via Judge0
router.post("/", runCode);

// POST /run/evaluate — mock AI evaluation
router.post("/evaluate", evaluateCode);

module.exports = router;
