"use client";

// ============================================================
// components/cases/AIWorkspacePanel.tsx
// Center column — AI Workspace.
// Reuses the existing useChat hook and /api/chat route.
// No new AI service created.
// ============================================================

import { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  PenLine,
  FileSearch,
  Scale,
  Send,
  Square,
  RotateCcw,
  Copy,
  Check,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LegalMarkdown, TypingIndicator, StreamingCursor } from "@/components/chat/markdown";
import { useChat } from "@/hooks/useChat";
import type { CaseDetail, AIWorkspacePrompt } from "@/lib/case-types";

// ── Quick prompt definitions ────────────────────────────────

function buildPrompts(caseDetail: CaseDetail): AIWorkspacePrompt[] {
  const { title, client, court, firNumber, type } = caseDetail;

  return [
    {
      id: "draft-bail",
      icon: "pen",
      label: "Draft Bail Application",
      color: "bg-violet-50 text-violet-600 border-violet-100",
      prompt: `Draft a bail application for the case: ${title}.\n\nClient: ${client}\nCourt: ${court}${firNumber ? `\nFIR No: ${firNumber}` : ""}\n\nGenerate a complete, court-ready bail application under Section 439 CrPC with proper headings, grounds, legal provisions, and prayer clause.`,
    },
    {
      id: "summarize-fir",
      icon: "file",
      label: "Summarize FIR",
      color: "bg-blue-50 text-blue-600 border-blue-100",
      prompt: `Provide a concise legal summary of the FIR in the case: ${title}.\n\nExtract and present:\n1. Sections invoked and their implications\n2. Key allegations\n3. Parties involved\n4. Timeline of events\n5. Investigating officer\n6. Key evidentiary issues\n\nFormat as a structured summary for the advocate's reference.`,
    },
    {
      id: "add-grounds",
      icon: "scale",
      label: "Add Grounds for Anticipatory Bail",
      color: "bg-amber-50 text-amber-600 border-amber-100",
      prompt: `List strong legal grounds for an anticipatory bail application in the case: ${title}.\n\nCase type: ${type}\nCourt: ${court}\n\nProvide specific, legally sound grounds including:\n- Relevant Supreme Court precedents\n- Analysis of flight risk\n- Evidence tampering risk\n- Personal liberty (Article 21)\n- Nature of allegations\n- Proposed bail conditions\n\nFormat as numbered grounds suitable for direct insertion into a petition.`,
    },
  ];
}

// ── Icon map ────────────────────────────────────────────────

const PROMPT_ICONS: Record<string, React.ElementType> = {
  pen: PenLine,
  file: FileSearch,
  scale: Scale,
};

// ── Component ───────────────────────────────────────────────

export function AIWorkspacePanel({ caseDetail }: { caseDetail: CaseDetail }) {
  const { messages, isLoading, error, sendMessage, clearMessages, stopStreaming } = useChat();
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const prompts = buildPrompts(caseDetail);

  // Auto-scroll on new content
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg) return;
    setInput("");
    await sendMessage(msg);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyMessage = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Panel header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex items-center gap-2">
        <div className="h-5 w-5 rounded-md bg-violet-600 flex items-center justify-center">
          <Sparkles className="h-3 w-3 text-white" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-600">
          AI Workspace
        </p>
        {hasMessages && (
          <button
            onClick={clearMessages}
            className="ml-auto flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-600 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Messages / empty state */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {!hasMessages ? (
          // Quick prompt cards
          <EmptyWorkspace prompts={prompts} onPrompt={handleSend} />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                copiedId={copiedId}
                onCopy={copyMessage}
              />
            ))}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 bg-white p-3">
        {hasMessages && !isLoading && (
          // Quick prompt chips after first message
          <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
            {prompts.map((p) => {
              const Icon = PROMPT_ICONS[p.icon];
              return (
                <button
                  key={p.id}
                  onClick={() => handleSend(p.prompt)}
                  className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1 text-[11px] font-medium text-gray-600 hover:border-blue-300 hover:text-blue-600 whitespace-nowrap transition-colors shrink-0"
                >
                  <Icon className="h-3 w-3" />
                  {p.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about this case…"
            rows={1}
            className="flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all overflow-hidden"
            style={{ maxHeight: "120px" }}
            onInput={(e) => {
              const t = e.target as HTMLTextAreaElement;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 120) + "px";
            }}
          />
          {isLoading ? (
            <button
              onClick={stopStreaming}
              className="h-9 w-9 shrink-0 rounded-xl bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200 transition-colors"
              title="Stop"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="h-9 w-9 shrink-0 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="text-[10px] text-gray-400 mt-1.5 text-center">
          AI responses are based on legal data and may need review.
        </p>
      </div>
    </div>
  );
}

// ── Empty workspace ─────────────────────────────────────────

function EmptyWorkspace({
  prompts,
  onPrompt,
}: {
  prompts: AIWorkspacePrompt[];
  onPrompt: (text: string) => void;
}) {
  return (
    <div className="flex flex-col h-full justify-center">
      {/* Greeting */}
      <div className="text-center mb-6">
        <div className="h-12 w-12 rounded-2xl bg-violet-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
        <h3 className="text-sm font-semibold text-gray-900">Ask AI</h3>
        <p className="text-xs text-gray-500 mt-1">
          Get drafts, analysis, and legal research — all in context.
        </p>
      </div>

      {/* Quick prompt cards */}
      <div className="space-y-2">
        {prompts.map((p) => {
          const Icon = PROMPT_ICONS[p.icon];
          return (
            <button
              key={p.id}
              onClick={() => onPrompt(p.prompt)}
              className={cn(
                "w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left hover:shadow-sm transition-all group",
                p.color
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-sm font-medium">&ldquo;{p.label}&rdquo;</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Message bubble ──────────────────────────────────────────

function MessageBubble({
  msg,
  copiedId,
  onCopy,
}: {
  msg: { id: string; role: "user" | "assistant"; content: string; isStreaming?: boolean };
  copiedId: string | null;
  onCopy: (id: string, content: string) => void;
}) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-2.5 max-w-[85%]">
          <p className="text-sm text-white leading-relaxed">{msg.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2 group">
      <div className="h-6 w-6 rounded-full bg-violet-100 border border-violet-200 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="h-3 w-3 text-violet-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="rounded-2xl rounded-tl-sm bg-white border border-gray-200 px-4 py-3 shadow-sm">
          {msg.isStreaming && !msg.content ? (
            <TypingIndicator />
          ) : (
            <>
              <LegalMarkdown content={msg.content} />
              {msg.isStreaming && <StreamingCursor />}
            </>
          )}
        </div>
        {!msg.isStreaming && msg.content && (
          <div className="flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onCopy(msg.id, msg.content)}
              className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-600 transition-colors"
            >
              {copiedId === msg.id ? (
                <><Check className="h-3 w-3 text-green-500" /> Copied</>
              ) : (
                <><Copy className="h-3 w-3" /> Copy</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
