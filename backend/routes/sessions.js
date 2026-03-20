const express = require("express");
const router = express.Router();
const { getSession, upsertSession, getAllSessions } = require("../controllers/sessionController");

// GET /api/sessions/:roomId — load saved code for a room
router.get("/:roomId", getSession);

// GET /api/sessions — list all rooms
router.get("/", getAllSessions);

// POST /api/sessions/:roomId — save code for a room
router.post("/:roomId", upsertSession);

module.exports = router;
