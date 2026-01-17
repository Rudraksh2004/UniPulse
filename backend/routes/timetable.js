const express = require("express");
const Timetable = require("../models/Timetable");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ➕ Add timetable entry (protected)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { subject, day, startTime, endTime, room } = req.body;

    // Basic validation
    if (!subject || !day || !startTime || !endTime) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    // 🚫 Check for overlapping classes
    const conflict = await Timetable.findOne({
      user: req.user.id,
      day,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime }
    });

    if (conflict) {
      return res.status(400).json({
        message: "Time conflict with another class"
      });
    }

    // ✅ No conflict, create entry
    const entry = new Timetable({
      user: req.user.id,
      subject,
      day,
      startTime,
      endTime,
      room
    });

    await entry.save();
    res.status(201).json(entry);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// 📥 Get all timetable entries for logged in user
router.get("/", authMiddleware, async (req, res) => {
  try {
    const entries = await Timetable.find({ user: req.user.id }).sort({
      day: 1,
      startTime: 1,
    });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ❌ Delete timetable entry
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Timetable.findByIdAndDelete(req.params.id);
    res.json({ message: "Entry deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ✏️ Update timetable entry
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { subject, day, startTime, endTime, room } = req.body;

    const updated = await Timetable.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id }, // only allow own entries
      { subject, day, startTime, endTime, room },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "Entry not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
