const mongoose = require("mongoose");

const examSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  time: {
    type: String
  },
  description: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model("Exam", examSchema);
