import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const apiKey = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("Missing API key. Set OPENAI_API_KEY or GEMINI_API_KEY in the .env file.");
  process.exit(1);
}

const client = new OpenAI({ apiKey });

app.use(cors());
app.use(express.json());

app.post("/api", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: message,
    });

    const reply =
      response.output?.[0]?.content?.[0]?.text ||
      response.output_text ||
      "";

    res.json({ success: true, reply });
  } catch (err) {
    console.error("ai-error", err);
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : JSON.stringify(err),
    });
  }
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
