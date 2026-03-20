const mongoose = require("mongoose");

// Enhanced Session model with language + role support
const sessionSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true, index: true },
  code: { type: String, default: "" },
  language: { type: String, default: "javascript" },
  chat: { type: Array, default: [] },
  history: {
    type: [{
      code: String,
      timestamp: Date
    }],
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model("Session", sessionSchema);