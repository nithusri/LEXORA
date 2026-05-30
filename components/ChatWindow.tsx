// ============================================================
// components/ChatWindow.tsx
// Pure UI layer. All AI logic lives in useChat + the API route.
// No keyword checks. No template injections. No mock calls.
// ============================================================

"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { useChat } from "@/hooks/useChat";

export default function ChatWindow() {
  const { messages, isLoading, error, sendMessage, clearMessages, stopStreaming } =
    useChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    await sendMessage(text);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto bg-white dark:bg-zinc-950">
      {/* ── Header ──────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-indigo-600">Lexora AI</span>
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
            Legal Copilot
          </span>
        </div>
        <button
          onClick={clearMessages}
          className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition"
        >
          New chat
        </button>
      </header>

      {/* ── Messages ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center text-zinc-400">
            <p className="text-lg font-medium text-zinc-600 dark:text-zinc-300">
              How can I help you today?
            </p>
            <p className="text-sm max-w-sm">
              Ask me about legal drafting, IPC sections, bail applications,
              petitions, FIR summaries, or any legal concept.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 shrink-0">
                L
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-sm"
              }`}
            >
              {msg.content}
              {msg.isStreaming && (
                <span className="inline-block ml-1 w-1.5 h-4 bg-current opacity-70 animate-pulse rounded-sm" />
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className="text-center text-sm text-red-500">{error}</div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input ───────────────────────────────────────────── */}
      <div className="px-4 pb-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex items-end gap-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about IPC sections, draft a notice, summarize an FIR…"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none py-1 max-h-44"
          />
          {isLoading ? (
            <button
              onClick={stopStreaming}
              className="shrink-0 p-2 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 transition"
              title="Stop generating"
            >
              <StopIcon />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="shrink-0 p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Send"
            >
              <SendIcon />
            </button>
          )}
        </div>
        <p className="text-center text-[11px] text-zinc-400 mt-2">
          Lexora AI can make mistakes. Verify important legal information.
        </p>
      </div>
    </div>
  );
}

// ── Micro icons ──────────────────────────────────────────────
function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  );
}
