"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function LegalMarkdown({ content }: { content: string }) {
  return (
    <div className="prose-legal text-sm leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      <div className="h-2 w-2 rounded-full bg-blue-400 dot-1" />
      <div className="h-2 w-2 rounded-full bg-blue-400 dot-2" />
      <div className="h-2 w-2 rounded-full bg-blue-400 dot-3" />
    </div>
  );
}

export function StreamingCursor() {
  return <span className="typing-cursor" />;
}
