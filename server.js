import "dotenv/config";

import cors from "cors";
import express from "express";
import multer from "multer";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { connectDB } from "./config/db.js";
import { NAMESPACE, PORT, TEXT_FIELD, validateEnv } from "./config/env.js";
import chatRoutes, { askRouter } from "./routes/chatRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";

validateEnv();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const distPath = join(__dirname, "dist");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/chat", askRouter);

// Serve built React views in production (local/non-Vercel hosting)
if (!process.env.VERCEL && existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(join(distPath, "index.html"));
  });
}

// Global error handler
app.use((error, _req, res, _next) => {
  console.error("Global server error:", error);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: error.message });
  }

  res.status(400).json({ error: error.message || "Request failed." });
});

async function start() {
  const mongoConnected = await connectDB();

  app.listen(PORT, () => {
    console.log("--------------------------------------");
    console.log("Company Knowledge Assistant (MERN MVC)");
    console.log("--------------------------------------");
    console.log(`Server:     http://localhost:${PORT}`);
    console.log(`MongoDB:    ${mongoConnected ? "connected" : "disconnected (browser fallback)"}`);
    console.log("Embedding:  Pinecone Integrated (llama-text-embed-v2)");
    console.log(`Text field: ${TEXT_FIELD}`);
    console.log(`Namespace:  ${NAMESPACE}`);
    console.log("--------------------------------------");
  });
}

if (!process.env.VERCEL) {
  start();
}

export default app;
