import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 180 },
    type: { type: String, enum: ["pdf", "txt"], required: true },
    documentId: { type: String, required: true },
    pages: { type: Number, default: 1 },
    chunks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const DocumentModel =
  mongoose.models.Document || mongoose.model("Document", documentSchema);
