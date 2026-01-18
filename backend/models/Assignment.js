const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  dueDate: {
    type: String, // YYYY-MM-DD
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "submitted"],
    default: "pending"
  },
  description: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model("Assignment", assignmentSchema);
