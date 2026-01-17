const express = require("express");
const mongoose = require("mongoose");
const userRoutes = require("./routes/user");
const timetableRoutes = require("./routes/timetable");
const attendanceRoutes = require("./routes/attendance");

require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();
app.use(express.json());

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("DB error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/attendance", attendanceRoutes);

app.get("/", (req, res) => {
  res.send("UniPulse Backend running 🚀");
});

app.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});
