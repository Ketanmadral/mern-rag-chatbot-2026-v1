import React, { useEffect, useRef, useState } from "react";

export default function Composer({
  value,
  onChange,
  onSubmit,
  disabled,
  inputRef,
  onNotify,
}) {
  const recognitionRef = useRef(null);
  const voiceBaseRef = useRef("");
  const latestValueRef = useRef(value);
  const [isListening, setIsListening] = useState(false);

  latestValueRef.current = value;

  const resizeTextarea = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      inputRef.current?.focus();
    };
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const base = voiceBaseRef.current.trim();
      const spoken = transcript.trim();
      const nextText = base && spoken ? `${base} ${spoken}` : spoken || base;
      onChange(nextText);
      requestAnimationFrame(resizeTextarea);
    };
    recognition.onerror = (event) => {
      onNotify(`Voice search error: ${event.error}`, true);
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, [inputRef, onChange, onNotify]);

  const handleVoiceClick = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      onNotify("Voice search not available in this browser or context.", true);
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      voiceBaseRef.current = latestValueRef.current || "";
      try {
        recognition.start();
      } catch {
        onNotify("Voice search not available in this browser or context.", true);
      }
    }
  };

  const isAskDisabled = disabled || !value.trim();

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const clean = value.trim();
    if (!clean || disabled) return;
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors.
      }
    }
    onChange("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    onSubmit(clean);
  };

  const handleInputChange = (event) => {
    onChange(event.target.value);
    resizeTextarea();
  };

  return (
    <footer className="composer-area">
      <form className="composer" onSubmit={handleFormSubmit}>
        <div className="composer-row">
          <textarea
            ref={inputRef}
            id="questionInput"
            rows={1}
            value={value}
            onChange={handleInputChange}
            placeholder="Ask anything about your company..."
            aria-label="Ask a question"
          />
          <div className="button-group">
            <button
              className={`voice-button${isListening ? " recording" : ""}`}
              id="voiceToggle"
              type="button"
              title={isListening ? "Listening... click to stop" : "Voice input"}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              onClick={handleVoiceClick}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect
                  x="9"
                  y="3"
                  width="6"
                  height="11"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v3M8.5 21h7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                className="visualizer"
                viewBox="0 0 24 24"
                fill="none"
                style={{ display: isListening ? "block" : "none" }}
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeOpacity="0.3"
                />
              </svg>
            </button>
            <button
              className="send-button"
              type="submit"
              disabled={isAskDisabled}
              aria-label="Send message"
            >
              <span>Ask</span>
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M4 10h11m0 0-4-4m4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
        <div className="composer-hint">
          <span className="sparkle">✳</span> Grounded in your company knowledge
        </div>
      </form>
    </footer>
  );
}
