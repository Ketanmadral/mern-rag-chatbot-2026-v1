# Company Knowledge Assistant

A **MERN stack** (**M**ongoDB, **E**xpress.js, **R**eact, **N**ode.js) RAG chatbot organized using the **MVC** (Model–View–Controller) pattern for searching internal PDF and text documents. It uses LangChain JS for document loading, recursive chunking, and orchestration; Pinecone integrated embeddings (`llama-text-embed-v2`) for vector storage and semantic search; Google Gemini for grounded answers; and MongoDB (Mongoose) for persistent chat history and document metadata.

## Features

- **Document Q&A (RAG):** Upload PDF and TXT files (up to 10 files per upload, configurable max size via `MAX_FILE_MB`) and ask questions grounded in your indexed documents.
- **Inline Citations & Sources:** Answers include inline citation numbers (`[1]`, `[2]`, …) with expandable source cards showing the file name, page number (when available), and excerpt.
- **Recent Chats & Persistence:** Chats and uploaded document metadata are stored in MongoDB when `MONGODB_URI` is configured; falls back gracefully to browser `localStorage` if MongoDB is disconnected.
- **Document Library Management:** View and delete indexed documents from Pinecone (and MongoDB metadata).
- **Voice Search:** Ask questions using the browser Web Speech API directly from the microphone button inside the composer.
- **Dark / Light Theme:** Toggle between dark and light mode from the top-right corner with preferences saved in `localStorage`.
- **Single `node_modules/`:** Backend and React (Vite) frontend share a single root `package.json` and `node_modules/`.

## Requirements

- **Node.js 20+**
- **MongoDB** (local instance or MongoDB Atlas connection string — optional for local `localStorage` fallback)
- **Google AI Studio API key** (`GOOGLE_API_KEY`)
- **Pinecone API key and serverless document index** (`PINECONE_API_KEY`, `PINECONE_INDEX`)

## Project Structure (MERN MVC)

```text
company-knowledge-assistant/
├── config/
│   ├── db.js                  # MongoDB connection helper (Mongoose)
│   └── env.js                 # Environment variable validation & config
├── models/                    # [M] Data models (Mongoose schemas)
│   ├── Chat.js                # Conversations, messages, and cited sources
│   └── Document.js            # Uploaded document metadata
├── views/                     # [V] React frontend (Vite root)
│   ├── index.html
│   └── src/
│       ├── components/
│       │   ├── Composer.jsx   # Textbox with grouped voice & Ask buttons
│       │   ├── MessageList.jsx# Messages, loading indicator, source cards
│       │   ├── Sidebar.jsx    # Recent chats & document library sidebar
│       │   ├── Toast.jsx      # Notification toast
│       │   ├── Topbar.jsx     # Top-right dark/light theme toggle
│       │   └── Welcome.jsx    # Empty-state welcome screen
│       ├── api.js             # Fetch helpers for /api/*
│       ├── App.jsx            # Main React application state
│       ├── main.jsx           # React entry point
│       └── styles.css         # Light & dark theme styling
├── controllers/               # [C] Request handlers & business logic
│   ├── chatController.js      # Chat CRUD and RAG question answering
│   ├── documentController.js  # Document list, upload, and delete
│   └── healthController.js    # Server, RAG, and MongoDB health status
├── routes/                    # Express route definitions
│   ├── chatRoutes.js          # /api/chats and /api/chat
│   ├── documentRoutes.js      # /api/documents
│   └── healthRoutes.js        # /api/health
├── services/
│   └── ragService.js          # PDF/TXT loading, chunking, Pinecone & Gemini
├── scripts/
│   └── create-index.js        # Helper to create a compatible Pinecone index
├── sample-pdf/                # Sample PDF files for testing
├── dist/                      # Production React build output (from npm run build)
├── server.js                  # Express + Node.js entry point
├── vite.config.js             # Vite config (builds views/ -> dist/)
├── .env.example               # Example environment configuration
├── .gitignore
├── package.json               # Single package.json for backend & frontend
└── package-lock.json
```

## Setup

1. **Configure environment variables:** Copy `.env.example` to `.env` and add your keys (`MONGODB_URI`, `GOOGLE_API_KEY`, `PINECONE_API_KEY`, `PINECONE_INDEX`).

2. **Install packages** (single root `node_modules/`):

   ```sh
   npm install --legacy-peer-deps
   ```

   > `--legacy-peer-deps` is needed due to a peer dependency version mismatch between `@langchain/pinecone` and `@pinecone-database/pinecone`.

3. **Create a Pinecone index** (if you don't already have one):

   ```sh
   npm run create-index -- chatbot-rag-vectors
   ```

   This creates an AWS `us-east-1` serverless document index using Pinecone integrated embeddings (`llama-text-embed-v2`, 1024 dimensions) on the `chunk_text` field (`PINECONE_INTEGRATED_EMBED=true`). Set `PINECONE_INDEX` in `.env` to match the index name.

4. **Start the app:**

   - **Development** (Express API on `http://localhost:3000`, React/Vite dev server with HMR on `http://localhost:5173`):

     ```sh
     npm run dev
     ```

   - **Production** (builds `views/` into `dist/` and serves everything from Express on `http://localhost:3000`):

     ```sh
     npm run build
     npm start
     ```

5. Open `http://localhost:5173` (dev) or `http://localhost:3000` (production), upload PDF or TXT files from the **YOUR LIBRARY** sidebar, and ask a question.

## RAG Flow

1. **Load:** PDF pages are loaded with LangChain `PDFLoader`; TXT files are decoded as UTF-8.
2. **Split:** `RecursiveCharacterTextSplitter` creates 1,000-character chunks with 180-character overlap (configurable via `CHUNK_SIZE` and `CHUNK_OVERLAP` in `.env`).
3. **Embed and index:** Chunks and metadata (`source`, `documentId`, `pageNumber`, `chunkNumber`) are upserted in batches of 96 to the configured Pinecone index and namespace. Pinecone automatically embeds `chunk_text` using `llama-text-embed-v2` (no client-side embedding field is sent). Uploaded file metadata is also recorded in MongoDB when connected.
4. **Retrieve:** Each question runs a Pinecone integrated semantic search (`topK = RETRIEVAL_K`); matches with a relevance score of at least `0.25` are passed as context.
5. **Answer:** Gemini answers strictly from the retrieved excerpts, treats document text as untrusted content, and includes inline source numbers (`[1]`, `[2]`, …). The UI shows the matching file name, page number when available, excerpt, and saves the conversation to MongoDB (or `localStorage` fallback).

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server, RAG key configuration, and MongoDB status |
| `GET` | `/api/documents` | Lists indexed documents from Pinecone (and MongoDB metadata) |
| `POST` | `/api/documents` | Uploads, chunks, and indexes up to 10 PDF/TXT files |
| `DELETE` | `/api/documents/:name` | Deletes a document's chunks from Pinecone and metadata from MongoDB |
| `GET` | `/api/chats` | Lists saved chats from MongoDB |
| `GET` | `/api/chats/:id` | Fetches a single chat from MongoDB |
| `DELETE` | `/api/chats/:id` | Deletes a chat from MongoDB |
| `POST` | `/api/chat` | Runs RAG query and saves the exchange to MongoDB (when connected) |

## Configuration

See [.env.example](.env.example) for all environment variables:

- `PORT` — Express server port (default: `3000`)
- `MONGODB_URI` — MongoDB connection string (optional; falls back to browser `localStorage`)
- `GOOGLE_API_KEY` — Google AI Studio API key
- `CHAT_MODEL` — Gemini chat model (e.g., `gemini-2.5-flash` or `gemini-3.5-flash-lite`)
- `PINECONE_API_KEY` — Pinecone API key
- `PINECONE_INDEX` — Pinecone index name
- `PINECONE_NAMESPACE` — Pinecone namespace (default: `company-docs`)
- `PINECONE_INTEGRATED_EMBED` — Must be `true` for the current server
- `PINECONE_TEXT_FIELD` — Must be `chunk_text` for the current server
- `CHUNK_SIZE` / `CHUNK_OVERLAP` — Text splitter settings (default: `1000` / `180`)
- `RETRIEVAL_K` — Number of chunks retrieved per query (default: `5`, range `1–100`)
- `MAX_FILE_MB` — Maximum upload size per file in MB (default: `20`)

> **Security Note:** The Pinecone index is expected to exist before the first request. Keep `.env` private. This starter does not include employee sign-in, role-based access control, or audit logs; add those before exposing it to a company network.
