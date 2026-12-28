import mongoose from "mongoose";
import { MONGODB_URI } from "./env.js";

let connected = false;

export async function connectDB() {
  if (!MONGODB_URI) {
    console.warn(
      "MONGODB_URI is not set. Running without MongoDB persistence (chats will fall back to browser storage)."
    );
    return false;
  }

  if (connected && mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    connected = true;
    console.log("MongoDB connected successfully.");
    return true;
  } catch (error) {
    connected = false;
    console.error("MongoDB connection failed:", error.message);
    return false;
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
