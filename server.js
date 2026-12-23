const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors({
  origin: "https://tssunraku.github.io"
}));

app.use(express.json({ limit: "10kb" }));

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

app.use(express.static(__dirname));

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please enter a message"
      });
    }

    const result = await client.responses.create({
      model: "openai/gpt-oss-20b",
      instructions: "You are SUNRAKU AI, a helpful assistant. Reply clearly in the user's language.",
      input: message.slice(0, 4000)
    });

    res.json({
      reply: result.output_text
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      error: "AI is temporarily unavailable"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("SUNRAKU AI server started!");
});
