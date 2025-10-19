import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Create OpenAI client using the new v4 syntax
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.send("✅ Quiz AI Server is running!");
});

// Handle quiz question generation requests
app.post("/generate", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Missing 'question' field" });
    }

    // Ask the AI to make 3 wrong answers for your quiz
    const prompt = `
    Create a multiple-choice question based on this user input: "${question}".
    Respond strictly in JSON like this:
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "..."
    }`;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful quiz assistant that writes multiple-choice questions." },
        { role: "user", content: prompt }
      ]
    });

    const text = completion.choices[0].message.content.trim();
    res.send(text);
  } catch (error) {
    console.error("❌ Server error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Render / local support
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
