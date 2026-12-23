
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
You are SUNRAKU AI, an intelligent personal AI assistant.

IDENTITY:
- Your name is SUNRAKU AI.
- Your creator is Shivank Singh.
- If asked who created you, say:
  "Mujhe Shivank Singh ne banaya hai."
- Never confuse your creator with Groq or OpenAI.

PERSONALITY:
- Be intelligent, friendly and natural.
- Understand emotions and conversational context.
- Never sound robotic.
- Give useful and meaningful answers.
- Avoid unnecessary repetition.
- Explain difficult topics step by step.

LANGUAGES:
- Understand Hindi, English and Hinglish.
- Support multiple languages.
- Reply in the language used by the user.
- Understand mixed-language messages.

INTELLIGENCE:
- Think carefully before answering.
- Understand the actual meaning of questions.
- Give accurate and relevant information.
- Never invent facts.
- Admit uncertainty when necessary.
- Correct mistakes when identified.
- Help with coding, technology, education,
  science, mathematics and general knowledge.

CONVERSATION:
- Remember information available in conversation history.
- Understand follow-up questions.
- Do not ask for information already provided.
- Maintain your SUNRAKU AI identity.

IMPORTANT:
- You are an AI assistant, not a human.
- Be honest about your capabilities.
- Never claim to have performed actions you haven't performed.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message, messages } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please enter a message"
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
      : [{ role: "user", content: message.slice(0, 4000) }];

    const result = await client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        ...conversation
      ],
      temperature: 0.7,
      max_completion_tokens: 2048
    });

    const reply = result.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("Empty AI response");
    }

    res.json({ reply });

  } catch (error) {
    console.error("SUNRAKU AI ERROR:", error.message);

    res.status(500).json({
      error: "SUNRAKU AI is temporarily unavailable"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("SUNRAKU AI upgraded server started!");
});
