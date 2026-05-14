import express from "express";
import Groq from "groq-sdk";

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Text is required",
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "GROQ_API_KEY is missing in env",
      });
    }

    // limit text to avoid token explosion
    const shortText = text.slice(0, 1500);

    // create client per request (safe)
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = `
You are a quiz generator.

Create exactly 5 multiple-choice questions (MCQ).

Rules:
- Return ONLY valid JSON
- No markdown
- No explanations
- Each question must have 4 options
- answer is index (0-3)

Format:
{
  "questions": [
    {
      "question": "",
      "options": ["", "", "", ""],
      "answer": 0
    }
  ]
}

Text:
${shortText}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
    });

    const raw = completion.choices[0]?.message?.content || "";

    // clean response
    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsed;

    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.log("RAW AI RESPONSE:", raw);

      return res.status(500).json({
        error: "Invalid JSON from AI",
      });
    }

    return res.json(parsed);

  } catch (err) {
    console.error("QUIZ ERROR:", err);

    return res.status(500).json({
      error: "Failed to generate quiz",
      details: err.message,
    });
  }
});

export default router;