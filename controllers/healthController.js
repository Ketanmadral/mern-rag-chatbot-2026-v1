import { isDbConnected } from "../config/db.js";
import { isRagConfigured, NAMESPACE, TEXT_FIELD } from "../config/env.js";

export function getHealth(_req, res) {
  const configured = isRagConfigured();

  res.json({
    status: configured ? "ready" : "setup_required",
    configured,
    mongoConnected: isDbConnected(),
    embeddingMode: "pinecone_integrated",
    embeddingModel: "llama-text-embed-v2",
    textField: TEXT_FIELD,
    namespace: NAMESPACE,
  });
}
