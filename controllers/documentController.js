import { isDbConnected } from "../config/db.js";
import { DocumentModel } from "../models/Document.js";
import {
  deleteDocumentFromPinecone,
  indexUploadedFiles,
  loadLibraryFromPinecone,
} from "../services/ragService.js";

export async function listDocuments(_req, res) {
  try {
    const files = await loadLibraryFromPinecone();
    let metadata = [];

    if (isDbConnected()) {
      metadata = await DocumentModel.find(
        {},
        { name: 1, type: 1, pages: 1, chunks: 1, createdAt: 1 }
      )
        .sort({ name: 1 })
        .lean();
    }

    res.json({ files, documents: metadata });
  } catch (error) {
    console.error("Document listing error:", error);
    res.status(500).json({ error: "Unable to load documents." });
  }
}

export async function uploadDocuments(req, res) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: "Choose at least one PDF or TXT file." });
    }

    const result = await indexUploadedFiles(files);

    if (isDbConnected()) {
      await Promise.all(
        result.fileSummaries.map((summary) =>
          DocumentModel.findOneAndUpdate({ name: summary.name }, summary, {
            upsert: true,
            new: true,
          })
        )
      );
    }

    res.json({
      success: true,
      files: files.map((file) => file.originalname),
      pages: result.pages,
      chunks: result.chunks,
      upserted: result.upserted,
      message: "Documents uploaded and indexed successfully.",
    });
  } catch (error) {
    console.error("Document upload error:", error);
    res.status(500).json({ error: error.message || "Document upload failed." });
  }
}

export async function removeDocument(req, res) {
  const name = req.params.name;
  if (!name || name.length > 180 || /[\\/]/.test(name)) {
    return res.status(400).json({ error: "Invalid document name." });
  }

  try {
    await deleteDocumentFromPinecone(name);
    if (isDbConnected()) {
      await DocumentModel.deleteOne({ name });
    }

    res.json({ success: true, deleted: name });
  } catch (error) {
    console.error("Document deletion error:", error);
    res.status(500).json({ error: "Unable to delete document." });
  }
}
