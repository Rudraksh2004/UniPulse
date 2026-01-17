const express = require("express");
const Attendance = require("../models/Attendance");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ➕ Mark attendance
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { subject, date, status } = req.body;

    if (!subject || !date || !status) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Prevent duplicate for same day + subject
    const exists = await Attendance.findOne({
      user: req.user.id,
      subject,
      date
    });

    if (exists) {
      return res.status(400).json({ message: "Attendance already marked for this date" });
    }

    const record = new Attendance({
      user: req.user.id,
      subject,
      date,
      status
    });

    await record.save();
    res.status(201).json(record);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// 📥 Get all attendance records
router.get("/", authMiddleware, async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user.id })
      .sort({ date: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// 📊 Get attendance percentage per subject
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user.id });

    const summary = {};

    records.forEach(r => {
      if (!summary[r.subject]) {
        summary[r.subject] = { total: 0, present: 0 };
      }
      summary[r.subject].total += 1;
      if (r.status === "present") summary[r.subject].present += 1;
    });

    const result = Object.keys(summary).map(subject => ({
      subject,
      total: summary[subject].total,
      present: summary[subject].present,
      percentage: ((summary[subject].present / summary[subject].total) * 100).toFixed(1)
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
