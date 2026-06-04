"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  SendHorizontal,
  Square,
  Sparkles,
  MessageSquarePlus,
  Scale,
  PenLine,
  FileText,
  Landmark,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LegalMarkdown, TypingIndicator, StreamingCursor } from "@/components/chat/markdown";
import { MOCK_CASES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

type ChatSession = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: string;
};

const QUICK_PROMPTS = [
  { id: "bail", icon: PenLine, label: "Bail Application", prompt: "Draft a bail application under Section 439 CrPC. Please outline the key structure, grounds, and prayer clause." },
  { id: "fir", icon: FileText, label: "FIR Summary", prompt: "Summarize a typical FIR narrative: identify sections invoked, parties, timeline, and investigative steps. Use bullet points." },
  { id: "notice", icon: Landmark, label: "Legal Notice", prompt: "Draft a legal notice for breach of contract. Include demand for payment and 15-day compliance window." },
  { id: "grounds", icon: Scale, label: "Bail Grounds", prompt: "List strong grounds for regular bail: liberty interest, presumption of innocence, flight risk analysis, tampering risk, and severity balancing." },
  { id: "review", icon: ShieldCheck, label: "Draft Checklist", prompt: "Provide a court-ready review checklist for a draft filing: jurisdiction, parties, verification, annexures, citation format, prayer clarity, and limitation." },
];

function newId() {
  return Math.random().toString(36).slice(2, 11);
}

function ChatUI() {
  const searchParams = useSearchParams();
  const caseSlug = searchParams.get("case");
  const linkedCase = caseSlug ? MOCK_CASES.find((c) => c.id === caseSlug) : null;

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [awaitingFirst, setAwaitingFirst] = useState(false);
  const stopRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeSession = sessions.find((s) => s.id === activeId) ?? null;
  const messages = activeSession?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, awaitingFirst, streaming]);

  const newChat = useCallback(() => {
    stopRef.current = true;
    setStreaming(false);
    setAwaitingFirst(false);
    setActiveId(null);
    setDraft("");
    setTimeout(() => textareaRef.current?.focus(), 100);
  }, []);

  const selectSession = useCallback((id: string) => {
    stopRef.current = true;
    setStreaming(false);
    setAwaitingFirst(false);
    setActiveId(id);
  }, []);

  const deleteSession = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
  }, [activeId]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    setDraft("");
    stopRef.current = false;

    const userMsg: Message = {
      id: newId(),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    let sessionId = activeId;

    // Capture history BEFORE state update
    const historyMessages = activeId
      ? (sessions.find((s) => s.id === activeId)?.messages ?? [])
      : [];

    setSessions((prev) => {
      if (sessionId && prev.find((s) => s.id === sessionId)) {
        return prev.map((s) =>
          s.id === sessionId
            ? { ...s, messages: [...s.messages, userMsg], updatedAt: new Date().toISOString() }
            : s
        );
      } else {
        const newSession: ChatSession = {
          id: newId(),
          title: trimmed.slice(0, 50) + (trimmed.length > 50 ? "…" : ""),
          messages: [userMsg],
          updatedAt: new Date().toISOString(),
        };
        sessionId = newSession.id;
        return [newSession, ...prev];
      }
    });

    setAwaitingFirst(true);
    setStreaming(true);

    // Build API payload — last 20 messages for context window
    const apiMessages = [
      ...historyMessages.slice(-20).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: trimmed },
    ];

    const assistantMsgId = newId();

    try {
      const authUser = JSON.parse(localStorage.getItem("lexora_auth_user") || "{}");

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, userId: authUser.email }),
      });

      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      setAwaitingFirst(false);

      // Insert empty assistant bubble
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                messages: [
                  ...s.messages,
                  { id: assistantMsgId, role: "assistant" as const, content: "", createdAt: new Date().toISOString() },
                ],
              }
            : s
        )
      );
      setActiveId(sessionId!);

      // Read SSE stream
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      let buffer = "";

      while (true) {
        if (stopRef.current) { reader.cancel(); break; }

        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const t = line.trim();
          if (!t || t === "data: [DONE]") continue;
          if (!t.startsWith("data: ")) continue;
          try {
            const chunk = JSON.parse(t.slice(6))?.choices?.[0]?.delta?.content ?? "";
            if (!chunk) continue;
            accumulated += chunk;
            const snap = accumulated;
            setSessions((prev) =>
              prev.map((s) =>
                s.id === sessionId
                  ? {
                      ...s,
                      updatedAt: new Date().toISOString(),
                      messages: s.messages.map((m) =>
                        m.id === assistantMsgId ? { ...m, content: snap } : m
                      ),
                    }
                  : s
              )
            );
          } catch { /* skip malformed line */ }
        }
      }
    } catch (err) {
      console.error("[Lexora] Stream error:", err);
      // Clean up empty assistant bubble on failure
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? { ...s, messages: s.messages.filter((m) => m.id !== assistantMsgId) }
            : s
        )
      );
    } finally {
      setAwaitingFirst(false);
      setStreaming(false);
      stopRef.current = false;
    }
  }, [streaming, activeId, sessions]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(draft);
    }
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-gray-200 bg-white shrink-0">
        <div className="p-3 border-b border-gray-100">
          <button
            onClick={newChat}
            className="flex items-center gap-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white hover:border-blue-300 hover:text-blue-700 transition-all"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New conversation
          </button>
        </div>

        {linkedCase && (
          <div className="mx-3 mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-500 mb-1">Case Context</p>
            <p className="text-xs font-semibold text-blue-900 leading-snug">{linkedCase.title}</p>
            <p className="text-[11px] text-blue-600 mt-0.5">{linkedCase.court}</p>
          </div>
        )}

        <div className="px-3 pt-3 pb-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 px-1">Conversations</p>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {sessions.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8 px-4 leading-relaxed">
              No conversations yet. Start by asking a legal question below.
            </p>
          ) : (
            <div className="space-y-0.5">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => selectSession(s.id)}
                  className={cn(
                    "group flex items-start gap-2 rounded-lg px-3 py-2.5 cursor-pointer transition-all",
                    s.id === activeId
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  <p className="flex-1 text-xs font-medium line-clamp-2 leading-relaxed">{s.title}</p>
                  <button
                    onClick={(e) => deleteSession(s.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-red-500 shrink-0 mt-0.5 transition-opacity"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main chat */}
      <div className="flex flex-1 flex-col min-w-0 bg-white">
        {/* Chat header */}
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 bg-white px-3 py-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 leading-tight">Lexora Legal AI</p>
              <p className="text-[11px] text-gray-400 truncate">
                {linkedCase ? linkedCase.title : "General counsel · Smart responses"}
              </p>
            </div>
          </div>
          {streaming && (
            <button
              onClick={() => { stopRef.current = true; setStreaming(false); setAwaitingFirst(false); }}
              className="shrink-0 flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
            {messages.length === 0 && !awaitingFirst && (
              <div className="text-center py-8 space-y-6">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg">
                  <Scale className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Your AI Legal Copilot</h2>
                  <p className="text-sm text-gray-500 max-w-sm mx-auto">
                    Ask any legal question, request a draft, or analyze a case. I respond like a senior advocate.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 max-w-md mx-auto px-2">
                  {QUICK_PROMPTS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => sendMessage(p.prompt)}
                      disabled={streaming}
                      className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-all disabled:opacity-50 whitespace-nowrap"
                    >
                      <p.icon className="h-3 w-3 shrink-0" />
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={cn("flex animate-fade-up", msg.role === "user" ? "justify-end" : "justify-start")}
                >
                  {msg.role === "assistant" && (
                    <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 mt-1 mr-2.5 shadow-sm">
                      <Sparkles className="h-3.5 w-3.5 text-white" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3",
                      msg.role === "user"
                        ? "rounded-br-md bg-blue-600 text-white text-sm leading-relaxed"
                        : "rounded-bl-md border border-gray-200 bg-gray-50 text-gray-900"
                    )}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div>
                        {msg.content ? <LegalMarkdown content={msg.content} /> : null}
                        {streaming && isLast && msg.content.length > 0 && <StreamingCursor />}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {awaitingFirst && (
              <div className="flex justify-start animate-fade-up">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 mt-1 mr-2.5 shadow-sm">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="rounded-2xl rounded-bl-md border border-gray-200 bg-gray-50 px-4 py-3">
                  <TypingIndicator />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input bar */}
        <div className="shrink-0 border-t border-gray-100 bg-white px-3 py-3 pb-safe">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-2 rounded-xl border border-gray-200 bg-gray-50 pl-4 pr-2 py-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  // auto-resize
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask a legal question…"
                disabled={streaming}
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder:text-gray-400 outline-none disabled:opacity-50 leading-relaxed py-1 min-h-[24px] max-h-[120px]"
                style={{ height: "24px" }}
              />
              <button
                onClick={() => sendMessage(draft)}
                disabled={!draft.trim() || streaming}
                className="shrink-0 flex items-center justify-center h-8 w-8 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm mb-0.5"
              >
                <SendHorizontal className="h-4 w-4" />
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-1.5">Not legal advice · verify all filings before court</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <AppShell title="AI Chat" noPadding>
      <Suspense fallback={
        <div className="flex h-full items-center justify-center text-gray-400 text-sm gap-2">
          <div className="h-4 w-4 rounded-full border-2 border-blue-300 border-t-blue-600 animate-spin" />
          Loading…
        </div>
      }>
        <ChatUI />
      </Suspense>
    </AppShell>
  );
}
