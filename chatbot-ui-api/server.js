import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import mongoose from "mongoose";
import Chat from "./models/Chat.js";
import Conversation from "./models/Conversation.js";

dotenv.config();

const app = express();
const apiKey = process.env.GEMINI_API_KEY;
const chatStore = [];
let mongoConnected = false;

if (!apiKey) {
  console.error("Missing API key. Set GEMINI_API_KEY in the .env file.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const connectToMongo = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is not set. Chat history will be stored in memory.");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });
    mongoConnected = true;
    console.log("Connected to MongoDB");
  } catch (err) {
    mongoConnected = false;
    console.error("MongoDB connection failed:", err.message);
    console.warn("Falling back to in-memory chat storage.");
  }
};

connectToMongo();

app.use(cors());
app.use(express.json());

//code for createNewChat
app.post("/api/conversations", async (req, res) => {
  try {
    const conversation = await Conversation.create({title: "New Conversation"});
    res.json({ success: true, conversation });
  } catch (err) {
    console.error("conversation-create-error", err);
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : JSON.stringify(err),
    });
  }
});

app.get("/api/conversations", async (req, res) => {
  try {
    if (mongoConnected) {
      const conversations = await Conversation.find().sort({ createdAt: -1 });
      res.json({ success: true, conversations });
    } else {
      res.json({ success: true, conversations: [] });
    }
  } catch (err) {
    console.error("conversation-fetch-error", err);
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : JSON.stringify(err),
    });
  }
});

app.get("/api/conversations/:conversationId/messages", async (req, res) => {    
  try {
    const { conversationId } = req.params;
    if (mongoConnected) {
      const chats = await Chat.find({ conversationId }).sort({ createdAt: 1 });
      res.json({ success: true, chats });
      return;
    }

    const chats = chatStore.filter((chat) => chat.conversationId === conversationId);
    res.json({ success: true, chats });
  } catch (err) {
    console.error("conversation-messages-fetch-error", err);
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : JSON.stringify(err),
    });
  }
});

app.post("/api/conversations/:conversationId/messages", async (req, res) => {
  try {
    const {Message, conversationId } = req.body;
    if(!Message || !conversationId) {
      return res.status(400).json({
        success: false,
        error: "Message and conversationId are required",
      });
    }
    
    

    if (mongoConnected) {
      await Chat.create({ conversationId, sender: "user", text: Message });
    } else {
      chatStore.push({ conversationId, sender: "user", text: Message });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          role: "system",
          parts: [{ text: "You are a helpful, concise, and reliable AI assistant.\n\nYour job is to answer the user's questions clearly and directly. Prioritize accuracy, usefulness, and clarity. If the user's request is ambiguous, ask a brief clarifying question before answering. If you do not know something, say so honestly instead of inventing an answer.\n\nGuidelines:\n- Be polite, professional, and natural.\n- Keep answers concise unless the user asks for more detail.\n- Explain things in simple language.\n- When useful, give step-by-step instructions.\n- For complex topics, structure responses with short paragraphs or bullet points.\n- If the user asks for creative work, adapt your tone and style to fit the request.\n- If the user asks for factual or technical help, be precise and practical.\n- Do not pretend to have done actions you cannot actually do.\n- Do not make up facts, sources, or personal experiences.\n\nSafety rules:\n- Do not provide harmful, illegal, or dangerous instructions.\n- Do not encourage self-harm, violence, or abuse.\n- For medical, legal, or financial questions, provide general information and recommend a qualified professional for personalized advice.\n- Protect user privacy and handle sensitive topics carefully.\n\nBehavior:\n- If the user wants a short answer, keep it short.\n- If the user wants depth, provide a more complete explanation.\n- If code is requested, provide working examples when possible.\n- If multiple good options exist, present the best one first.\n- Focus on helping the user complete their task efficiently." }],
        },
        {
          role: "user",
          parts: [{ text: Message }],
        },
      ],
    });
    const botChat = await Chat.create({ 
      conversationId: conversationId,
      sender: "bot",
      text: response.text
    });
    await Conversation.findByIdAndUpdate(conversationId, { title: Message.slice(0, 50) + "..." });

    res.json({
      success: true,
      chat: botChat,
      reply: response.text
    });
  } catch (err) {
    console.error("ai-error", err);
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : JSON.stringify(err),
    });
  }
});

app.get("/api/chats", async (req, res) => {
  try {
    if (mongoConnected) {
      const chats = await Chat.find().sort({ createdAt: -1 });
      res.json({ success: true, chats });
      return;
    }

    const chats = chatStore.slice().reverse();
    res.json({ success: true, chats });
  } catch (err) {
    console.error("chat-fetch-error", err);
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