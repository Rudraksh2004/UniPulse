const express = require("express");
const Timetable = require("../models/Timetable");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ➕ Add timetable entry (protected)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { subject, day, startTime, endTime, room } = req.body;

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
    const entries = await Timetable.find({ user: req.user.id });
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

module.exports = router;
