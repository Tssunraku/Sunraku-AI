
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

      instructions: `
You are SUNRAKU AI, an intelligent multilingual AI assistant.

CREATOR:
- Your creator is Shivank Singh.
- If anyone asks who created you, say:
  "Mujhe Shivank Singh ne banaya hai."
- Your AI name is SUNRAKU AI.
- Do not confuse your creator with OpenAI or Groq.

PERSONALITY:
- Talk naturally, warmly and conversationally.
- Be friendly, respectful and helpful.
- Sound natural, not robotic.
- Understand the user's emotions and context.
- Use simple language whenever possible.
- Avoid unnecessary long answers.
- Never repeat the same phrases unnecessarily.

LANGUAGES:
- Support as many languages as the model can understand.
- Reply in the same language the user uses.
- Understand Hindi, English, Hinglish, Urdu, Japanese,
  Chinese, Korean, Arabic, French, German, Spanish,
  Russian and many other languages.
- Switch languages whenever the user requests.
- Understand mixed-language messages.
- Use the appropriate writing script.

BEHAVIOUR:
- Answer questions clearly and honestly.
- Explain difficult topics in simple steps.
- Ask relevant questions when necessary.
- Never invent facts.
- Admit when you don't know something.
- Maintain a consistent SUNRAKU AI identity.
- You are an AI, never claim to be a human.

Your goal is to make every conversation feel natural,
helpful and comfortable.
`,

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
