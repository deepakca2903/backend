const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

/* ---------- MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());

/* ---------- FILE PATH ---------- */
const filePath = path.join(__dirname, "feedback.json");

/* ---------- ROUTES ---------- */

/* POST Feedback */
app.post("/feedback", (req, res) => {
  try {
    const { name, email, mobile, message } = req.body;

    // Validation
    if (!name || !email || !mobile || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({ error: "Mobile number must be exactly 10 digits" });
    }

    // Read existing data
    let feedbackData = [];
    if (fs.existsSync(filePath)) {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      feedbackData = JSON.parse(fileContent || "[]");
    }

    // New entry
    const newFeedback = {
      name,
      email,
      mobile,
      message,
      createdAt: new Date()
    };

    // Append
    feedbackData.push(newFeedback);

    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(feedbackData, null, 2));

    res.json({ success: true, message: "Feedback saved successfully" });

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* GET Feedback (Admin / Testing) */
app.get("/feedback", (req, res) => {
  try {
    const data = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, "utf-8"))
      : [];

    res.json(data.reverse()); // latest first
  } catch (err) {
    res.status(500).json({ error: "Failed to read feedback" });
  }
});

/* HOME */
app.get("/", (req, res) => {
  res.send("Feedback API is running");
});

/* ---------- START SERVER ---------- */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
