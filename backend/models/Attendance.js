const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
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
    type: String, // keep simple for now (YYYY-MM-DD)
    required: true
  },
  status: {
    type: String,
    enum: ["present", "absent"],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
