require("dotenv").config();
const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/interview";

mongoose.connect(MONGO_URI);

mongoose.connection.on("connected", () => {
  console.log(`[DB] MongoDB connected → ${MONGO_URI}`);
});

mongoose.connection.on("error", (err) => {
  console.error("[DB] Connection error:", err.message);
});