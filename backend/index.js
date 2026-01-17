const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("DB error:", err));

app.get("/", (req, res) => {
  res.send("UniPulse Backend + DB running 🚀");
});

app.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});
