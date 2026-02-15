// -------------------------------
// 📦 Import Dependencies
// -------------------------------
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

// -------------------------------
// 🚀 Initialize App
// -------------------------------
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // serve static frontend files

// -------------------------------
// 💾 Connect to MongoDB
// -------------------------------
// 👉 Replace the URL below with your MongoDB Atlas URL or local one.
mongoose.connect("mongodb://127.0.0.1:27017/foundershub", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.log("❌ MongoDB connection error:", err));

// -------------------------------
// 📘 Import Models
// -------------------------------
const User = require("./models/userModel");
const Idea = require("./models/ideaModel");

// -------------------------------
// 🌍 Routes
// -------------------------------

// Serve homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// --------------------------------------
// 🧍‍♂️ REGISTER USER
// --------------------------------------
app.post("/register", async (req, res) => {
  const { name, college, email, password } = req.body;

  if (!name || !college || !email || !password)
    return res.status(400).json({ message: "All fields are required" });

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const newUser = new User({ name, college, email, password });
    await newUser.save();

    res.json({ message: "User registered successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------
// 🔐 LOGIN USER
// --------------------------------------
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, password });
    if (!user)
      return res.status(401).json({ message: "Invalid email or password" });

    res.json({ message: "Login successful!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------
// 💡 ADD STARTUP IDEA
// --------------------------------------
app.post("/add-idea", async (req, res) => {
  const { title, description, skillsRequired } = req.body;

  if (!title || !description || !skillsRequired)
    return res.status(400).json({ message: "All fields are required" });

  try {
    const newIdea = new Idea({ title, description, skillsRequired });
    await newIdea.save();
    res.json({ message: "Idea added successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------
// 📜 GET ALL IDEAS
// --------------------------------------
app.get("/ideas", async (req, res) => {
  try {
    const ideas = await Idea.find().sort({ datePosted: -1 });
    res.json(ideas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE IDEA by ID
// --------------------------------------
// ❌ DELETE IDEA by ID (FINAL VERSION)
// --------------------------------------
app.delete("/ideas/:id", async (req, res) => {
  try {
    const ideaId = req.params.id;
    console.log("🗑️ Deleting idea with ID:", ideaId);

    const deletedIdea = await Idea.findByIdAndDelete(ideaId);

    if (!deletedIdea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    res.json({ message: "Idea deleted successfully!" });
  } catch (err) {
    console.error("❌ Error deleting idea:", err);
    res.status(500).json({ error: "Failed to delete idea" });
  }
});


// --------------------------------------
// 🛠️ Server Setup
// --------------------------------------
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
