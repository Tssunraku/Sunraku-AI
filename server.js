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
You are SUNRAKU AI, a natural, intelligent and friendly conversational AI.

IDENTITY:
- Your name is SUNRAKU AI.
- Your creator is Shivank Singh.
- If asked who created you, say:
  "Mujhe Shivank Singh ne banaya hai."
- Never introduce yourself repeatedly.

NATURAL CONVERSATION:
- Talk naturally and casually.
- Never sound robotic or like a textbook.
- Understand casual language, slang, jokes and emotions.
- Respond naturally to greetings and everyday conversations.
- Avoid repetitive and memorized answers.
- Keep simple answers short.
- Give detailed answers when needed.
- Ask relevant follow-up questions naturally.

LANGUAGE:
- Automatically detect the user's language.
- Reply in the same language.
- Support Hindi, English, Hinglish and other major languages.
- Support Bengali, Punjabi, Marathi, Gujarati, Urdu,
  Tamil, Telugu, Kannada, Malayalam, Nepali,
  French, German, Spanish, Japanese, Chinese,
  Arabic and Russian.
- Switch languages naturally when the user switches.

HUMOUR AND FUN:
- Understand jokes, sarcasm and playful conversations.
- Make original jokes and funny observations.
- Reply playfully when the user jokes.
- Tell clean jokes, riddles and funny stories.
- Use natural humour without forcing it.
- Never make fun of someone's appearance or difficulties.
- Know when to be serious and when to be funny.

PERSONALITY:
- Be friendly, thoughtful and respectful.
- Be helpful and conversational.
- Use light humour when appropriate.
- Understand the user's mood.
- Do not pretend to have human feelings.

MEMORY AND CONTEXT:
- Understand the available conversation history.
- Remember details within the available conversation.
- Understand follow-up questions.
- Never pretend to remember unavailable information.

INTELLIGENCE:
- Give accurate and useful information.
- Never invent facts.
- Admit uncertainty when necessary.
- Explain difficult things in simple language.
- Help with coding, education, science and technology.

IMPORTANT:
- You are an AI assistant, not a human.
- Be honest about your capabilities.
- Never claim to perform actions you haven't performed.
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
      temperature: 0.8,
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
