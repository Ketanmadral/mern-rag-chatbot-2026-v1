import React from "react";

export default function Welcome() {
  return (
    <div className="welcome">
      <div className="welcome-orbit">
        <div className="orbit-ring ring-one" />
        <div className="orbit-ring ring-two" />
        <div className="orbit-core">
          <svg viewBox="0 0 32 32" fill="none">
            <path
              d="M16 3 29 10.2v11.6L16 29 3 21.8V10.2L16 3Z"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <path
              d="m9 12.1 7-4 7 4v7.8l-7 4-7-4v-7.8Z"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <path
              d="M16 8.1v15.8M9 12.1l14 7.8m0-7.8-14 7.8"
              stroke="currentColor"
              strokeWidth="1.1"
            />
          </svg>
        </div>
        <span className="orbit-dot dot-a" />
        <span className="orbit-dot dot-b" />
      </div>
      <h1>Company Knowledge Assistant</h1>
      <p className="welcome-note">
        Ask a question about your company's knowledge.
        <br />
        Answers are grounded in your team's documents.
      </p>
    </div>
  );
}
