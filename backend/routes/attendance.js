const express = require("express");
const Attendance = require("../models/Attendance");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ➕ Mark attendance (single + bulk supported)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const data = req.body;

    // If bulk (array)
    if (Array.isArray(data)) {
      const records = [];

      for (let item of data) {
        const { subject, date, status } = item;

        if (!subject || !date || !status) {
          return res.status(400).json({ message: "All fields are required" });
        }

        const exists = await Attendance.findOne({
          user: req.user.id,
          subject,
          date,
        });

        if (!exists) {
          records.push({
            user: req.user.id,
            subject,
            date,
            status,
          });
        }
      }

      await Attendance.insertMany(records);
      return res
        .status(201)
        .json({ message: "Bulk attendance saved", count: records.length });
    }

    // Single entry
    const { subject, date, status } = data;

    if (!subject || !date || !status) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await Attendance.findOne({
      user: req.user.id,
      subject,
      date,
    });

    if (exists) {
      return res
        .status(400)
        .json({ message: "Attendance already marked for this date" });
    }

    const record = new Attendance({
      user: req.user.id,
      subject,
      date,
      status,
    });

    await record.save();
    res.status(201).json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// 📥 Get all attendance records
router.get("/", authMiddleware, async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user.id }).sort({
      date: -1,
    });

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

    records.forEach((r) => {
      if (!summary[r.subject]) {
        summary[r.subject] = { total: 0, present: 0 };
      }
      summary[r.subject].total += 1;
      if (r.status === "present") summary[r.subject].present += 1;
    });

    const result = Object.keys(summary).map((subject) => ({
      subject,
      total: summary[subject].total,
      present: summary[subject].present,
      percentage: (
        (summary[subject].present / summary[subject].total) *
        100
      ).toFixed(1),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
