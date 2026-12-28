import { Router } from "express";
import multer from "multer";
import { extname } from "node:path";

import { MAX_FILE_MB } from "../config/env.js";
import {
  listDocuments,
  removeDocument,
  uploadDocuments,
} from "../controllers/documentController.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_MB * 1024 * 1024,
    files: 10,
  },
  fileFilter: (_req, file, callback) => {
    const extension = extname(file.originalname).toLowerCase();
    if (![".pdf", ".txt"].includes(extension)) {
      return callback(new Error("Only PDF and TXT files are supported."));
    }
    callback(null, true);
  },
});

router.get("/", listDocuments);
router.post("/", upload.array("files", 10), uploadDocuments);
router.delete("/:name", removeDocument);

export default router;
