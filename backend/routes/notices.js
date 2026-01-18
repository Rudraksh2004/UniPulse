const express = require("express");
const Notice = require("../models/Notice");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ➕ Add notice
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, message, date } = req.body;

    if (!title || !message || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const notice = new Notice({
      user: req.user.id,
      title,
      message,
      date
    });

    await notice.save();
    res.status(201).json(notice);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// 📥 Get all notices
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notices = await Notice.find({ user: req.user.id })
      .sort({ date: -1 });

    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// ❌ Delete notice
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await Notice.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!deleted) {
      return res.status(404).json({ message: "Notice not found" });
    }

    res.json({ message: "Notice deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
