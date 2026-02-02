const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoutes = require("./routes/user");
const timetableRoutes = require("./routes/timetable");
const attendanceRoutes = require("./routes/attendance");
const examRoutes = require("./routes/exams");
const assignmentRoutes = require("./routes/assignments");
const noticeRoutes = require("./routes/notices");
const authRoutes = require("./routes/auth");

require("dotenv").config();

const app = express();

/* =========================
   ✅ FIXED CORS CONFIG
   ========================= */
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://uni-pulse-one.vercel.app",        // ✅ your live frontend
      /\.vercel\.app$/,                         // ✅ all Vercel previews
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

/* =========================
   MongoDB
   ========================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("DB error:", err));

/* =========================
   Routes
   ========================= */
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

/* =========================
   Server
   ========================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/* =========================
   Global Error Handler
   ========================= */
app.use((err, req, res, next) => {
  console.error("🔥 Backend Error:", err);
  res.status(500).json({ message: "Internal server error" });
});
