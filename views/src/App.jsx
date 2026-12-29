import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  askQuestion,
  deleteChatById,
  deleteDocument,
  fetchChats,
  fetchDocuments,
  fetchHealth,
  uploadDocuments,
} from "./api.js";
import Composer from "./components/Composer.jsx";
import MessageList from "./components/MessageList.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Toast from "./components/Toast.jsx";
import Topbar from "./components/Topbar.jsx";
import Welcome from "./components/Welcome.jsx";

const HISTORY_KEY = "northstar-chat-history-v1";
const THEME_KEY = "northstar-theme";

function loadLocalHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "{}");
    const chats = Array.isArray(saved.chats)
      ? saved.chats.filter((chat) => chat.id && Array.isArray(chat.messages))
      : [];
    const activeChatId = chats.some((chat) => chat.id === saved.activeChatId)
      ? saved.activeChatId
      : null;
    return { chats, activeChatId };
  } catch {
    return { chats: [], activeChatId: null };
  }
}

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return (
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });
  const [mongoConnected, setMongoConnected] = useState(false);
  const [chats, setChats] = useState(() => loadLocalHistory().chats);
  const [activeChatId, setActiveChatId] = useState(
    () => loadLocalHistory().activeChatId
  );
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    isError: false,
  });

  const toastTimerRef = useRef(null);
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);
  const conversationRef = useRef(null);
  const activeChatIdRef = useRef(activeChatId);
  const chatsRef = useRef(chats);

  activeChatIdRef.current = activeChatId;
  chatsRef.current = chats;

  const notify = useCallback((message, isError = false) => {
    setToast({ visible: true, message, isError });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3200);
  }, []);

  const persistLocalHistory = useCallback((nextChats, nextActiveChatId) => {
    try {
      const savedChats = nextChats.map((chat) => ({
        ...chat,
        messages: chat.messages.filter((message) => !message.pending),
      }));
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify({ chats: savedChats, activeChatId: nextActiveChatId })
      );
    } catch {
      notify(
        "Browser storage is full or unavailable. This chat may not survive a refresh.",
        true
      );
    }
  }, [notify]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    let cancelled = false;
    fetchHealth()
      .then(async (health) => {
        if (cancelled) return;
        const dbReady = Boolean(health.mongoConnected);
        setMongoConnected(dbReady);

        if (dbReady) {
          try {
            const remoteChats = await fetchChats();
            if (!cancelled) setChats(remoteChats);
          } catch (error) {
            notify(`Could not load chat history. ${error.message}`, true);
          }
        }

        if (!health.configured) {
          notify("Add your Gemini and Pinecone keys to .env to get started.", true);
          return;
        }

        try {
          const files = await fetchDocuments();
          if (!cancelled) setDocuments(files);
        } catch (error) {
          notify(`Could not load the document library. ${error.message}`, true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          notify("Start the local server to connect to your knowledge base.", true);
        }
      });

    return () => {
      cancelled = true;
      clearTimeout(toastTimerRef.current);
    };
  }, [notify]);

  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;
  const activeMessages = activeChat?.messages || [];
  const isSending = Boolean(activeMessages.some((msg) => msg.pending));

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [activeMessages.length, activeChatId]);

  const handleSelectChat = (id) => {
    setActiveChatId(id);
    setSidebarOpen(false);
    if (!mongoConnected) persistLocalHistory(chats, id);
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setSidebarOpen(false);
    if (!mongoConnected) persistLocalHistory(chats, null);
    inputRef.current?.focus();
  };

  const handleGoHome = () => {
    setActiveChatId(null);
    setSidebarOpen(false);
    if (!mongoConnected) persistLocalHistory(chats, null);
  };

  const handleDeleteChat = async (id) => {
    if (!window.confirm("Delete this chat from your recent chats?")) return;

    if (mongoConnected) {
      try {
        await deleteChatById(id);
      } catch (error) {
        notify(error.message || "Could not delete chat.", true);
        return;
      }
    }

    const nextChats = chats.filter((chat) => chat.id !== id);
    const nextActiveId = activeChatId === id ? null : activeChatId;
    setChats(nextChats);
    setActiveChatId(nextActiveId);
    if (!mongoConnected) persistLocalHistory(nextChats, nextActiveId);
    notify("Chat deleted.");
  };

  const handleFilesSelected = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;
    setUploading(true);
    notify("Indexing documents…");
    try {
      const result = await uploadDocuments(files);
      setDocuments((prev) => [...new Set([...prev, ...(result.files || [])])]);
      notify(
        `Added ${result.files.length} document${result.files.length === 1 ? "" : "s"} · ${result.chunks} chunks indexed`
      );
    } catch (error) {
      const message =
        error instanceof TypeError
          ? "Cannot reach the server. Run npm run dev and open http://localhost:5173."
          : error.message || "Could not index those documents.";
      notify(message, true);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteDocument = async (name) => {
    if (!window.confirm(`Delete all indexed chunks named "${name}" from Pinecone?`)) {
      return;
    }
    try {
      await deleteDocument(name);
      setDocuments((prev) => prev.filter((item) => item !== name));
      notify("Document deleted from Pinecone.");
    } catch (error) {
      notify(error.message || "Could not delete document.", true);
    }
  };

  const handleAsk = useCallback(
    async (rawQuestion) => {
      const clean = rawQuestion.trim();
      if (!clean) return;

      const currentActiveId = activeChatIdRef.current;
      const existingChat = chatsRef.current.find((item) => item.id === currentActiveId);
      if (existingChat?.messages.some((message) => message.pending)) return;

      const tempChatId = existingChat ? existingChat.id : crypto.randomUUID();
      const userMsg = { role: "user", content: clean };
      const pendingMsg = { role: "assistant", content: "", pending: true };

      const updatedChats = existingChat
        ? chatsRef.current.map((chat) =>
            chat.id === tempChatId
              ? {
                  ...chat,
                  updatedAt: Date.now(),
                  messages: [...chat.messages, userMsg, pendingMsg],
                }
              : chat
          )
        : [
            ...chatsRef.current,
            {
              id: tempChatId,
              title: clean,
              updatedAt: Date.now(),
              messages: [userMsg, pendingMsg],
            },
          ];

      setChats(updatedChats);
      setActiveChatId(tempChatId);

      try {
        const result = await askQuestion(
          clean,
          existingChat && mongoConnected ? existingChat.id : undefined
        );
        const targetId = result.chatId || tempChatId;
        const assistantMsg = {
          role: "assistant",
          content: result.answer,
          sources: result.sources || [],
        };

        setChats((prev) => {
          const next = prev.map((chat) => {
            if (chat.id !== tempChatId) return chat;
            return {
              ...chat,
              id: targetId,
              updatedAt: Date.now(),
              messages: [...chat.messages.slice(0, -1), assistantMsg],
            };
          });
          if (!mongoConnected) persistLocalHistory(next, targetId);
          return next;
        });

        if (activeChatIdRef.current === tempChatId && targetId !== tempChatId) {
          setActiveChatId(targetId);
        }
      } catch (error) {
        const errorMsg = {
          role: "assistant",
          content:
            error.message || "Something went wrong. Check your connection and setup.",
          sources: [],
        };

        setChats((prev) => {
          const next = prev.map((chat) =>
            chat.id === tempChatId
              ? {
                  ...chat,
                  updatedAt: Date.now(),
                  messages: [...chat.messages.slice(0, -1), errorMsg],
                }
              : chat
          );
          if (!mongoConnected) persistLocalHistory(next, tempChatId);
          return next;
        });
      }
    },
    [mongoConnected, persistLocalHistory]
  );

  return (
    <>
      <div className="app-shell">
        {sidebarOpen && (
          <div
            className="sidebar-backdrop"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          documents={documents}
          uploading={uploading}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onGoHome={handleGoHome}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          onAddDocumentsClick={() => {
            setSidebarOpen(false);
            fileInputRef.current?.click();
          }}
          onDeleteDocument={handleDeleteDocument}
        />

        <main className="main-panel">
          <Topbar
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />

          <section className="conversation" ref={conversationRef}>
            {!activeMessages.length && <Welcome />}
            <MessageList messages={activeMessages} />
          </section>

          <Composer
            value={question}
            onChange={setQuestion}
            onSubmit={handleAsk}
            disabled={isSending}
            inputRef={inputRef}
            onNotify={notify}
          />
        </main>
      </div>

      <input
        ref={fileInputRef}
        id="fileInput"
        type="file"
        accept=".pdf,.txt,application/pdf,text/plain"
        multiple
        hidden
        onChange={handleFilesSelected}
      />
      <Toast toast={toast} />
    </>
  );
}
