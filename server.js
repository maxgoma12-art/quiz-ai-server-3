console.log("server.js loaded");
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

// Initialize OpenAI with API key from environment variables
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Endpoint to generate wrong answers for a quiz question
app.post("/generate-wrongs", async function(req, res) {
  const question = req.body.question;
  const answer = req.body.answer;

  if (!question || !answer) {
    res.status(400).json({ wrongs: ["Option1", "Option2", "Option3"] });
    return;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Create 3 plausible but incorrect answers for this question: "${question}". The correct answer is: "${answer}". Return as a JSON array.`
        }
      ],
      temperature: 0.7
    });

    let wrongs;
    try {
      wrongs = JSON.parse(response.choices[0].message.content);
      if (!Array.isArray(wrongs) || wrongs.length !== 3) {
        wrongs = ["Option1", "Option2", "Option3"];
      }
    } catch (err) {
      wrongs = ["Option1", "Option2", "Option3"];
    }

    res.setHeader("Content-Type", "application/json");
    res.send(JSON.stringify({ wrongs: wrongs }));
  } catch (err) {
    console.log("OpenAI error:", err);
    res.setHeader("Content-Type", "application/json");
    res.send(JSON.stringify({ wrongs: ["Option1", "Option2", "Option3"] }));
  }
});

// Start server on Render’s port or local 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, function() {
  console.log("Server running on port " + PORT);
});
