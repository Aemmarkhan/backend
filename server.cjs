const express = require("express");
const cors = require("cors");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));
require("dotenv").config();

const app = express();

// 🔥 IMPORTANT: Render provides PORT automatically
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check (Render likes this)
app.get("/", (req, res) => {
  res.send("Quran AI backend is running.");
});

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.json({
      success: false,
      error: "No message provided"
    });
  }

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://your-render-app.onrender.com",
          "X-Title": "Quran AI"
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.3-70b-instruct:free",
          messages: [
            {
              role: "system",
              content: `You are a Quran-based fact-checking AI.

Rules:
- Use ONLY the Quran
- Cite Quran references (Surah:Ayah)
- If the Quran does not explicitly answer, say so clearly
- Do NOT use hadith, scholars, or opinions
- Do NOT invent verses

Answer format:

Quran reference:
<surah:ayah list OR None>

Explanation:
<clear explanation>`
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.1,
          max_tokens: 400
        })
      }
    );

    const data = await response.json();

    if (!data.choices || !data.choices[0]) {
      return res.json({
        success: false,
        error: "No response from AI"
      });
    }

    res.json({
      success: true,
      answer: data.choices[0].message.content.trim()
    });

  } catch (err) {
    console.error("Backend error:", err);
    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Quran AI backend running on port ${PORT}`);
});
