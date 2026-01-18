const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true // YYYY-MM-DD
  }
}, { timestamps: true });

module.exports = mongoose.model("Notice", noticeSchema);
