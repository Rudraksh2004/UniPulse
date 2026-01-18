const express = require("express");
const Assignment = require("../models/Assignment");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ➕ Add assignment
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, subject, dueDate, description } = req.body;

    if (!title || !subject || !dueDate) {
      return res.status(400).json({ message: "Title, subject and due date are required" });
    }

    const assignment = new Assignment({
      user: req.user.id,
      title,
      subject,
      dueDate,
      description
    });

    await assignment.save();
    res.status(201).json(assignment);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// 📥 Get all assignments
router.get("/", authMiddleware, async (req, res) => {
  try {
    const assignments = await Assignment.find({ user: req.user.id })
      .sort({ dueDate: 1 }); // upcoming first

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// ✏️ Update assignment (mark submitted etc.)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const updated = await Assignment.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// ❌ Delete assignment
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await Assignment.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!deleted) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json({ message: "Assignment deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
