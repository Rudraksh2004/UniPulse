const express = require("express");
const Exam = require("../models/Exam");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ➕ Add exam
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { subject, date, time, description } = req.body;

    if (!subject || !date) {
      return res.status(400).json({ message: "Subject and date are required" });
    }

    const exam = new Exam({
      user: req.user.id,
      subject,
      date,
      time,
      description
    });

    await exam.save();
    res.status(201).json(exam);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// 📥 Get all exams
router.get("/", authMiddleware, async (req, res) => {
  try {
    const exams = await Exam.find({ user: req.user.id }).sort({ date: 1 });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// ❌ Delete exam
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const exam = await Exam.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json({ message: "Exam deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
