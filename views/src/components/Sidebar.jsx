import React from "react";

const TrashIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M4.5 6h11M8 6V4h4v2m-6 0 .7 10h6.6L14 6M8.5 9v4.5m3-4.5v4.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Sidebar({
  chats,
  activeChatId,
  documents,
  uploading,
  isOpen,
  onClose,
  onGoHome,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onAddDocumentsClick,
  onDeleteDocument,
}) {
  const sortedChats = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <aside className={`sidebar${isOpen ? " open" : ""}`}>
      <div className="sidebar-header">
        <a
          className="brand"
          href="/"
          aria-label="Company Knowledge home"
          onClick={(event) => {
            event.preventDefault();
            onGoHome();
          }}
        >
          <span className="brand-mark">
            <svg viewBox="0 0 28 28" fill="none">
              <path
                d="M14 2.75 25.25 9v10L14 25.25 2.75 19V9L14 2.75Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="m8 11.25 6-3.5 6 3.5v6.5l-6 3.5-6-3.5v-6.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M14 7.75v13M8 11.25l12 6.5M20 11.25l-12 6.5"
                stroke="currentColor"
                strokeWidth="1.25"
              />
            </svg>
          </span>
          <span className="brand-name">Company Knowledge</span>
        </a>
        <button
          className="icon-button small sidebar-close"
          type="button"
          title="Close menu"
          aria-label="Close sidebar menu"
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <div className="sidebar-rule" />

      <div className="sidebar-section-head">
        <span>RECENT CHATS</span>
        <button
          className="icon-button small"
          type="button"
          title="New chat"
          aria-label="New chat"
          onClick={onNewChat}
        >
          +
        </button>
      </div>
      <div className="recent-chats">
        {sortedChats.length ? (
          sortedChats.map((chat) => (
            <div className="sidebar-entry" key={chat.id}>
              <button
                className={`recent-chat${chat.id === activeChatId ? " selected" : ""}`}
                type="button"
                title={chat.title}
                onClick={() => onSelectChat(chat.id)}
              >
                {chat.title}
              </button>
              <button
                className="delete-entry"
                type="button"
                aria-label="Delete chat"
                title="Delete chat"
                onClick={() => onDeleteChat(chat.id)}
              >
                <TrashIcon />
              </button>
            </div>
          ))
        ) : (
          <div className="empty-library">Your chats will appear here.</div>
        )}
      </div>

      <div className="sidebar-section-head">
        <span>YOUR LIBRARY</span>
        <button
          className="icon-button small"
          type="button"
          title="Add documents"
          aria-label="Add documents"
          disabled={uploading}
          onClick={onAddDocumentsClick}
        >
          +
        </button>
      </div>
      <div className="document-list">
        {documents.length ? (
          documents.map((name) => {
            const type = name.toLowerCase().endsWith(".pdf") ? "pdf" : "txt";
            return (
              <div className="document-row sidebar-entry" key={name}>
                <span className={`file-type ${type === "txt" ? "txt" : ""}`}>
                  {type.toUpperCase()}
                </span>
                <span className="document-name" title={name}>
                  {name}
                </span>
                <button
                  className="delete-entry"
                  type="button"
                  aria-label="Delete document"
                  title="Delete document"
                  onClick={() => onDeleteDocument(name)}
                >
                  <TrashIcon />
                </button>
              </div>
            );
          })
        ) : (
          <div className="empty-library">Your sources will show up here.</div>
        )}
      </div>
    </aside>
  );
}
