const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Load mock data once at startup
const dataPath = path.join(__dirname, "mockData.json");
const mockData = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

// Analyze endpoint
app.post("/api/analyze", async (req, res) => {
  const { input } = req.body;

  if (!input || !input.trim()) {
    return res.status(400).json({ error: "Input is required" });
  }

  // simulate delay
  await new Promise(resolve => setTimeout(resolve, 700));

  const match = mockData.find(item =>
    input.toLowerCase().includes(item.keyword.toLowerCase())
  );

  if (!match) {
    return res.status(404).json({
      error: "No matching record found in mock database"
    });
  }

  res.json(match);
});

app.listen(PORT, () => {
  console.log(`🚀 Mock PriceTruth API running on http://localhost:${PORT}`);
});