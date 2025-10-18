const express = require("express");
const cors = require("cors");
const { Configuration, OpenAIApi } = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

app.post("/generate-wrongs", async (req, res) => {
  const { question, answer } = req.body;

  try {
    const prompt = `
Generate 3 plausible multiple-choice wrong answers for this question: 
"${question}" 
Correct answer: "${answer}"
Return only an array of 3 strings.
    `;
    
    const response = await openai.createChatCompletion({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    let text = response.data.choices[0].message.content;
    let wrongs;

    try {
      wrongs = JSON.parse(text);
    } catch {
      wrongs = text.split("\n").filter(t => t.trim() !== "");
    }

    res.json({ wrongs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI generation failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
