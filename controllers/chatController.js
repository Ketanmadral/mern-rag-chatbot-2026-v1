import mongoose from "mongoose";
import { isDbConnected } from "../config/db.js";
import { Chat } from "../models/Chat.js";
import { answerQuestion } from "../services/ragService.js";

function ensureDb(res) {
  if (!isDbConnected()) {
    res.status(503).json({
      error: "MongoDB is not connected. Set MONGODB_URI in .env to persist chats.",
    });
    return false;
  }
  return true;
}

function serializeChat(chat) {
  return {
    id: String(chat._id),
    title: chat.title,
    messages: chat.messages || [],
    updatedAt: new Date(chat.updatedAt).getTime(),
    createdAt: new Date(chat.createdAt).getTime(),
  };
}

export async function listChats(_req, res) {
  if (!ensureDb(res)) return;
  try {
    const chats = await Chat.find().sort({ updatedAt: -1 }).lean();
    res.json({ chats: chats.map(serializeChat) });
  } catch (error) {
    console.error("Chat listing error:", error);
    res.status(500).json({ error: "Unable to load chats." });
  }
}

export async function getChat(req, res) {
  if (!ensureDb(res)) return;
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid chat ID." });
  }

  try {
    const chat = await Chat.findById(req.params.id).lean();
    if (!chat) return res.status(404).json({ error: "Chat not found." });
    res.json({ chat: serializeChat(chat) });
  } catch (error) {
    console.error("Chat fetch error:", error);
    res.status(500).json({ error: "Unable to load chat." });
  }
}

export async function removeChat(req, res) {
  if (!ensureDb(res)) return;
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid chat ID." });
  }

  try {
    const deleted = await Chat.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Chat not found." });
    res.json({ success: true, deleted: req.params.id });
  } catch (error) {
    console.error("Chat deletion error:", error);
    res.status(500).json({ error: "Unable to delete chat." });
  }
}

export async function askChat(req, res) {
  try {
    const question =
      typeof req.body?.question === "string" ? req.body.question.trim() : "";
    const chatId =
      typeof req.body?.chatId === "string" ? req.body.chatId.trim() : "";

    if (!question || question.length > 2000) {
      return res.status(400).json({
        error: "Enter a question up to 2,000 characters.",
      });
    }

    const { answer, sources } = await answerQuestion(question);

    let savedChatId = chatId || null;
    if (isDbConnected()) {
      let chatDoc = null;
      if (chatId && mongoose.isValidObjectId(chatId)) {
        chatDoc = await Chat.findById(chatId);
      }

      if (!chatDoc) {
        chatDoc = new Chat({ title: question.slice(0, 200), messages: [] });
      }

      chatDoc.messages.push(
        { role: "user", content: question, sources: [] },
        { role: "assistant", content: answer, sources }
      );
      await chatDoc.save();
      savedChatId = String(chatDoc._id);
    }

    res.json({ success: true, chatId: savedChatId, answer, sources });
  } catch (error) {
    console.error("RAG chat error:", error);
    res.status(500).json({
      error: "Unable to process your question. Please try again.",
    });
  }
}
