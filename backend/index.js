const express = require("express");
const mongoose = require("mongoose");
const userRoutes = require("./routes/user");
const timetableRoutes = require("./routes/timetable");
const attendanceRoutes = require("./routes/attendance");
const examRoutes = require("./routes/exams");
const assignmentRoutes = require("./routes/assignments");
const noticeRoutes = require("./routes/notices");
const cors = require("cors");

require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();

/* ✅ CORS FIX (MOST IMPORTANT) */
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://uni-pulse-gxou.vercel.app", // ✅ YOUR REAL VERCEL DOMAIN
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

app.use(express.json());

// MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("DB error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/notices", noticeRoutes);

app.get("/", (req, res) => {
  res.send("UniPulse Backend running 🚀");
});

/* ✅ PORT FIX (Render compatible) */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Global error handler (VERY IMPORTANT)
app.use((err, req, res, next) => {
  console.error("🔥 Backend Error:", err);

  res.status(500).json({
    message: "Internal server error",
  });
});
