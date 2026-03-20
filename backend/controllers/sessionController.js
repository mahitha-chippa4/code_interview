const Session = require("../models/Session");

/**
 * GET /api/sessions/:roomId
 * Returns saved session code and language for a room
 */
const getSession = async (req, res) => {
  try {
    const { roomId } = req.params;
    const session = await Session.findOne({ roomId });
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/sessions
 * Returns all room IDs (for sidebar listing)
 */
const getAllSessions = async (req, res) => {
  try {
    const sessions = await Session.find({}, { roomId: 1, updatedAt: 1, language: 1, _id: 0 })
      .sort({ updatedAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/sessions/:roomId
 * Saves or updates code for a room
 */
const upsertSession = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { code, language } = req.body;

    const session = await Session.findOneAndUpdate(
      { roomId },
      { code, language, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSession, getAllSessions, upsertSession };
