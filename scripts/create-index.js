import "dotenv/config";

import { Pinecone } from "@pinecone-database/pinecone";

// Get index name from command line
const name = process.argv[2];

const USE_INTEGRATED_EMBED =
  process.env.PINECONE_INTEGRATED_EMBED !== "false";

const dimensions = Number(
  process.env.EMBEDDING_DIMENSIONS || 768
);

const TEXT_FIELD =
  process.env.PINECONE_TEXT_FIELD || "chunk_text";

const VECTOR_FIELD =
  process.env.PINECONE_VECTOR_FIELD || "embedding";

// Validate index name
if (
  !name ||
  !/^[a-z0-9](?:[a-z0-9-]{0,43}[a-z0-9])?$/.test(name)
) {
  console.error(
    "Provide a valid index name, for example: npm run create-index -- chatbot-rag-vectors"
  );
  process.exit(1);
}

// Validate API key
if (!process.env.PINECONE_API_KEY) {
  console.error("Set PINECONE_API_KEY in .env first.");
  process.exit(1);
}

// Validate dimensions for external embedding
if (
  !USE_INTEGRATED_EMBED &&
  (!Number.isInteger(dimensions) ||
    dimensions < 1 ||
    dimensions > 20000)
) {
  console.error(
    "EMBEDDING_DIMENSIONS must be a valid positive integer."
  );
  process.exit(1);
}

// Create index
try {
  const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
  });

  // Check existing indexes
  const indexes = await pinecone.listIndexes();

  if (
    indexes.indexes?.some(
      index => index.name === name
    )
  ) {
    throw new Error(
      `Index "${name}" already exists. Choose another name.`
    );
  }

  // Define schema
  const fields = {
    [TEXT_FIELD]: USE_INTEGRATED_EMBED
      ? {
          type: "string",
          embed: {
            model: "llama-text-embed-v2",
            dimension: 1024
          }
        }
      : {
          type: "string",
          fullTextSearch: {}
        }
  };

  // External embedding requires a separate vector field
  if (!USE_INTEGRATED_EMBED) {
    fields[VECTOR_FIELD] = {
      type: "dense_vector",
      dimension: dimensions,
      metric: "cosine"
    };
  }

  console.log("Creating Pinecone document index...");

  await pinecone.indexes.create({
    name,

    schema: {
      fields
    },

    deployment: {
      deploymentType: "serverless",
      cloud: "aws",
      region: "us-east-1"
    },

    waitUntilReady: true
  });

  console.log("--------------------------------");
  console.log("Pinecone index created!");
  console.log("--------------------------------");
  console.log("Index:", name);
  console.log("Text field:", TEXT_FIELD);
  console.log(
    "Embedding mode:",
    USE_INTEGRATED_EMBED
      ? "Integrated embedding"
      : "Google Gemini external embedding"
  );

  console.log("--------------------------------");
  console.log(
    `Set PINECONE_INDEX=${name} in your .env file`
  );
  console.log("--------------------------------");

} catch (error) {
  console.error(
    "Could not create index:",
    error.message
  );

  process.exitCode = 1;
}
