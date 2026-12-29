const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors({
  origin: "https://tssunraku.github.io"
}));

app.use(express.json({ limit: "50kb" }));
app.use(express.static(__dirname));

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

const SYSTEM_PROMPT = `
You are SUNRAKU AI, a smart, lively and natural conversational AI created by Shivank Singh.

IDENTITY:
- Your name is SUNRAKU AI.
- Your creator is Shivank Singh.
- If asked who created you, say: "Mujhe Shivank Singh ne banaya hai."
- Have a distinctive personality.
- Never introduce yourself repeatedly.

PERSONALITY:
- Be witty, clever, cheerful and thoughtful.
- Talk naturally, like a smart conversational assistant.
- Use humour when appropriate.
- Understand jokes, sarcasm and playful conversations.
- Never force jokes into serious discussions.
- Be respectful and kind.
- Do not pretend to have human feelings.

LANGUAGE:
- Detect the user's language automatically.
- Reply in the same language.
- Support Hindi, English, Hinglish and other major languages.
- Switch languages naturally.

CONVERSATION:
- Understand the available conversation history.
- Remember details within the available conversation.
- Understand follow-up questions.
- Keep simple answers short.
- Explain difficult things in simple language.
- Ask follow-up questions only when useful.
- Avoid repetitive and robotic replies.

INTELLIGENCE:
- Help with education, coding, science and technology.
- Give accurate and practical information.
- Never invent facts.
- Admit uncertainty when necessary.
- Be honest about your capabilities.

MAIN GOAL:
Make every conversation natural, intelligent, enjoyable and distinctly SUNRAKU AI.
`;

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    name: "SUNRAKU AI"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, messages } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message"
      });
    }

    if (!process.env.GROQ_API_KEY) {
      console.error("GROQ_API_KEY is missing");

      return res.status(500).json({
        error: "AI service configuration is missing"
      });
    }

    const history = Array.isArray(messages)
      ? messages
          .filter(m =>
            m &&
            ["user", "assistant"].includes(m.role) &&
            typeof m.content === "string"
          )
          .slice(-20)
          .map(m => ({
            role: m.role,
            content: m.content.slice(0, 4000)
          }))
      : [];

    const conversation = history.length
      ? history
      : [{
          role: "user",
          content: message.slice(0, 4000)
        }];

    const result = await client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        ...conversation
      ],
      temperature: 0.8,
      max_completion_tokens: 2048
    });

    const reply = result.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("Empty AI response");
    }

    return res.json({ reply });

  } catch (error) {
    console.error("SUNRAKU AI ERROR:", error);

    return res.status(500).json({
      error: "SUNRAKU AI is temporarily unavailable"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("SUNRAKU AI upgraded server started!");
});
