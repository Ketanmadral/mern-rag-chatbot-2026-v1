import React from "react";

function renderFormattedText(value) {
  const raw = Array.isArray(value)
    ? value.map((part) => part?.text || "").join("\n")
    : String(value ?? "");

  const lines = raw.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\[[0-9]+\])/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) =>
          /^\[[0-9]+\]$/.test(part) ? (
            <sup className="inline-citation" key={partIdx}>
              {part}
            </sup>
          ) : (
            <React.Fragment key={partIdx}>{part}</React.Fragment>
          )
        )}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export default function MessageList({ messages }) {
  return (
    <div className="messages" aria-live="polite">
      {messages.map((message, index) => (
        <div className={`message ${message.role}`} key={index}>
          {message.role === "assistant" ? (
            <>
              <div className="message-avatar">✳</div>
              <div className="message-body">
                <div className="answer-label">ASSISTANT</div>
                {message.pending ? (
                  <div className="loading-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                ) : (
                  <>
                    <p>{renderFormattedText(message.content)}</p>
                    {Boolean(message.sources?.length) && (
                      <details className="answer-sources">
                        <summary>Sources ({message.sources.length})</summary>
                        <div className="source-list">
                          {message.sources.map((source) => (
                            <article className="source-card" key={source.id}>
                              <div className="source-card-head">
                                [{source.id}] {source.name}
                                {source.page ? ` · Page ${source.page}` : ""}
                              </div>
                              <p>
                                {source.excerpt}
                                {source.excerpt?.length >= 260 ? "…" : ""}
                              </p>
                            </article>
                          ))}
                        </div>
                      </details>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="message-body">{message.content}</div>
          )}
        </div>
      ))}
    </div>
  );
}
