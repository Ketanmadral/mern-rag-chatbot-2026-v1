import React from "react";

export default function Topbar({ isDark, onToggleTheme, onToggleSidebar }) {
  return (
    <header className="topbar">
      <button
        className="icon-button menu-toggle"
        type="button"
        title="Open menu"
        aria-label="Open sidebar menu"
        onClick={onToggleSidebar}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 7h16M4 12h16M4 17h16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div className="topbar-right">
        <button
          className="icon-button"
          id="themeToggle"
          type="button"
          title="Toggle dark/light mode"
          aria-label="Toggle dark/light mode"
          onClick={onToggleTheme}
        >
          {isDark ? (
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
