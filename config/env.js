export const PORT = Number(process.env.PORT || 3000);
export const MONGODB_URI = process.env.MONGODB_URI || "";
export const INDEX_NAME = process.env.PINECONE_INDEX;
export const NAMESPACE = process.env.PINECONE_NAMESPACE || "company-docs";
export const TEXT_FIELD = process.env.PINECONE_TEXT_FIELD || "chunk_text";

export const MAX_FILE_MB = Number(process.env.MAX_FILE_MB || 20);
export const CHUNK_SIZE = Number(process.env.CHUNK_SIZE || 1000);
export const CHUNK_OVERLAP = Number(process.env.CHUNK_OVERLAP || 180);
export const RETRIEVAL_K = Number(process.env.RETRIEVAL_K || 5);

export function validateEnv() {
  if (TEXT_FIELD !== "chunk_text") {
    throw new Error(
      'Your Pinecone index uses "chunk_text". Set PINECONE_TEXT_FIELD=chunk_text.'
    );
  }

  if (process.env.PINECONE_INTEGRATED_EMBED === "false") {
    throw new Error(
      "This server uses Pinecone integrated embeddings. Set PINECONE_INTEGRATED_EMBED=true."
    );
  }

  if (!Number.isInteger(PORT) || PORT <= 0) {
    throw new Error("Invalid PORT configuration.");
  }

  if (!Number.isInteger(MAX_FILE_MB) || MAX_FILE_MB <= 0) {
    throw new Error("Invalid MAX_FILE_MB configuration.");
  }

  if (
    !Number.isInteger(CHUNK_SIZE) ||
    CHUNK_SIZE <= 0 ||
    !Number.isInteger(CHUNK_OVERLAP) ||
    CHUNK_OVERLAP < 0 ||
    CHUNK_OVERLAP >= CHUNK_SIZE
  ) {
    throw new Error("Invalid chunking configuration.");
  }

  if (!Number.isInteger(RETRIEVAL_K) || RETRIEVAL_K < 1 || RETRIEVAL_K > 100) {
    throw new Error("Invalid RETRIEVAL_K configuration.");
  }
}

export function isRagConfigured() {
  return Boolean(
    process.env.GOOGLE_API_KEY &&
      process.env.PINECONE_API_KEY &&
      process.env.PINECONE_INDEX
  );
}
