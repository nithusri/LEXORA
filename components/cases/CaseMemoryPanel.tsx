"use client";

// ============================================================
// components/cases/CaseMemoryPanel.tsx
// Left column — tabbed Case Memory panel.
// Five tabs: Facts · Documents · Timeline · Hearing Notes · Opponent Arguments
// ============================================================

import { useState } from "react";
import {
  FileText,
  Clock,
  BookOpen,
  Users,
  AlignLeft,
  Upload,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Gavel,
  Paperclip,
  CircleDot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CaseMemory, MemoryTab } from "@/lib/case-types";

const TABS: { id: MemoryTab; label: string; icon: React.ElementType; shortLabel: string }[] = [
  { id: "facts", label: "Facts", shortLabel: "Facts", icon: AlignLeft },
  { id: "documents", label: "Documents", shortLabel: "Docs", icon: FileText },
  { id: "timeline", label: "Timeline", shortLabel: "Timeline", icon: Clock },
  { id: "hearingNotes", label: "Hearing Notes", shortLabel: "Hearings", icon: BookOpen },
  { id: "opponentArguments", label: "Opponent Arguments", shortLabel: "Opposition", icon: Users },
];

const EVENT_TYPE_COLOR: Record<string, string> = {
  filing: "bg-blue-500",
  hearing: "bg-violet-500",
  order: "bg-amber-500",
  arrest: "bg-red-500",
  bail: "bg-green-500",
  document: "bg-gray-400",
  note: "bg-gray-400",
};

const EVENT_TYPE_RING: Record<string, string> = {
  filing: "ring-blue-100",
  hearing: "ring-violet-100",
  order: "ring-amber-100",
  arrest: "ring-red-100",
  bail: "ring-green-100",
  document: "ring-gray-100",
  note: "ring-gray-100",
};

const SEVERITY_ICON: Record<string, React.ReactNode> = {
  high: <AlertCircle className="h-3.5 w-3.5 text-red-500" />,
  medium: <AlertCircle className="h-3.5 w-3.5 text-amber-500" />,
  low: <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />,
};

const DOC_TYPE_COLOR: Record<string, string> = {
  FIR: "bg-red-50 text-red-700",
  Contract: "bg-violet-50 text-violet-700",
  Petition: "bg-blue-50 text-blue-700",
  Affidavit: "bg-amber-50 text-amber-700",
  Order: "bg-green-50 text-green-700",
  Notice: "bg-orange-50 text-orange-700",
  Other: "bg-gray-100 text-gray-600",
};

export function CaseMemoryPanel({ memory }: { memory: CaseMemory }) {
  const [activeTab, setActiveTab] = useState<MemoryTab>("facts");

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Panel header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
          Case Memory
        </p>
      </div>

      {/* Tab strip */}
      <div className="flex flex-col gap-0.5 px-2 py-2 border-b border-gray-100">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors text-left w-full",
              activeTab === id
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <Icon
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                activeTab === id ? "text-blue-600" : "text-gray-400"
              )}
            />
            {label}
            {id === "facts" && memory.facts.length > 0 && (
              <span
                className={cn(
                  "ml-auto text-[10px] font-semibold rounded-full px-1.5 py-0.5",
                  activeTab === id
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-500"
                )}
              >
                {memory.facts.length}
              </span>
            )}
            {id === "documents" && memory.documents.length > 0 && (
              <span
                className={cn(
                  "ml-auto text-[10px] font-semibold rounded-full px-1.5 py-0.5",
                  activeTab === id
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-500"
                )}
              >
                {memory.documents.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "facts" && <FactsTab facts={memory.facts} />}
        {activeTab === "documents" && <DocumentsTab documents={memory.documents} />}
        {activeTab === "timeline" && <TimelineTab timeline={memory.timeline} />}
        {activeTab === "hearingNotes" && <HearingNotesTab notes={memory.hearingNotes} />}
        {activeTab === "opponentArguments" && (
          <OpponentTab args={memory.opponentArguments} />
        )}
      </div>
    </div>
  );
}

// ── Facts Tab ──────────────────────────────────────────────

function FactsTab({ facts }: { facts: CaseMemory["facts"] }) {
  if (facts.length === 0) {
    return <EmptyState icon={AlignLeft} message="No facts added yet" sub="Facts extracted from documents will appear here." />;
  }
  return (
    <div className="px-3 py-3 space-y-2">
      {facts.map((fact, i) => (
        <div
          key={fact.id}
          className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 group hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
        >
          <div className="flex gap-2">
            <span className="text-[10px] font-bold text-gray-300 mt-0.5 shrink-0 w-4">{i + 1}.</span>
            <p className="text-xs text-gray-700 leading-relaxed">{fact.content}</p>
          </div>
          {fact.source && (
            <div className="flex items-center gap-1.5 mt-1.5 ml-6">
              <span className="text-[10px] text-gray-400">Source:</span>
              <span className="text-[10px] font-medium text-blue-600 bg-blue-50 rounded px-1.5 py-0.5">
                {fact.source}
              </span>
              <span className="text-[10px] text-gray-300 ml-auto">{fact.addedAt}</span>
            </div>
          )}
        </div>
      ))}
      <button className="w-full mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-200 py-2 text-xs text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors">
        <AlignLeft className="h-3 w-3" />
        Add fact manually
      </button>
    </div>
  );
}

// ── Documents Tab ──────────────────────────────────────────

function DocumentsTab({ documents }: { documents: CaseMemory["documents"] }) {
  return (
    <div className="px-3 py-3 space-y-2">
      {documents.length === 0 ? (
        <EmptyState icon={Paperclip} message="No documents uploaded" sub="Upload FIRs, orders, and contracts." />
      ) : (
        documents.map((doc) => (
          <div
            key={doc.id}
            className="rounded-lg border border-gray-100 bg-white px-3 py-2.5 hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer group"
          >
            <div className="flex items-start gap-2">
              <div className="h-7 w-7 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                <FileText className="h-3.5 w-3.5 text-gray-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate group-hover:text-blue-700">
                  {doc.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={cn("text-[10px] font-medium rounded px-1.5 py-0.5", DOC_TYPE_COLOR[doc.type] ?? DOC_TYPE_COLOR.Other)}>
                    {doc.type}
                  </span>
                  <span className="text-[10px] text-gray-400">{doc.size}</span>
                </div>
                {doc.summary && (
                  <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed line-clamp-2">
                    {doc.summary}
                  </p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">{doc.uploadedAt}</p>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-blue-500 shrink-0 mt-1" />
            </div>
          </div>
        ))
      )}
      <button className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-200 py-2 text-xs text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors">
        <Upload className="h-3 w-3" />
        Upload document
      </button>
    </div>
  );
}

// ── Timeline Tab ───────────────────────────────────────────

function TimelineTab({ timeline }: { timeline: CaseMemory["timeline"] }) {
  if (timeline.length === 0) {
    return <EmptyState icon={Clock} message="No timeline events" sub="Events will appear as the case progresses." />;
  }
  return (
    <div className="px-3 py-3">
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[18px] top-0 bottom-0 w-px bg-gray-100" />
        <div className="space-y-4">
          {timeline.map((event) => (
            <div key={event.id} className="relative flex gap-3 pl-2">
              {/* Dot */}
              <div
                className={cn(
                  "h-4 w-4 rounded-full shrink-0 ring-2 z-10 mt-0.5",
                  EVENT_TYPE_COLOR[event.type] ?? "bg-gray-400",
                  EVENT_TYPE_RING[event.type] ?? "ring-gray-100"
                )}
              />
              <div className="flex-1 min-w-0 pb-1">
                <p className="text-[10px] text-gray-400 mb-0.5">{event.date}</p>
                <p className="text-xs font-semibold text-gray-800">{event.title}</p>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                  {event.description}
                </p>
                {event.outcome && (
                  <span className="inline-flex mt-1 text-[10px] font-medium bg-gray-100 text-gray-600 rounded px-1.5 py-0.5">
                    {event.outcome}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Hearing Notes Tab ──────────────────────────────────────

function HearingNotesTab({ notes }: { notes: CaseMemory["hearingNotes"] }) {
  if (notes.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        message="No hearing notes yet"
        sub="Add notes after each court appearance."
      />
    );
  }
  return (
    <div className="px-3 py-3 space-y-3">
      {notes.map((note) => (
        <div key={note.id} className="rounded-lg border border-gray-200 bg-white p-3">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <p className="text-xs font-semibold text-gray-900">{note.date}</p>
              <p className="text-[11px] text-gray-500">{note.court}</p>
            </div>
            {note.outcome && (
              <span
                className={cn(
                  "text-[10px] font-medium rounded-full px-2 py-0.5 shrink-0",
                  note.outcome === "argued" && "bg-green-50 text-green-700",
                  note.outcome === "adjourned" && "bg-amber-50 text-amber-700",
                  note.outcome === "reserved" && "bg-blue-50 text-blue-700",
                  note.outcome === "disposed" && "bg-gray-100 text-gray-600"
                )}
              >
                {note.outcome}
              </span>
            )}
          </div>
          {note.judge && (
            <p className="text-[11px] text-gray-500 mb-1.5 flex items-center gap-1">
              <Gavel className="h-3 w-3 text-gray-400" />
              {note.judge}
            </p>
          )}
          <p className="text-[11px] text-gray-700 leading-relaxed">{note.notes}</p>
          {note.nextDate && (
            <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-gray-100">
              <Calendar className="h-3 w-3 text-amber-500" />
              <p className="text-[11px] text-amber-600 font-medium">Next: {note.nextDate}</p>
            </div>
          )}
        </div>
      ))}
      <button className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-200 py-2 text-xs text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors">
        <BookOpen className="h-3 w-3" />
        Add hearing note
      </button>
    </div>
  );
}

// ── Opponent Arguments Tab ─────────────────────────────────

function OpponentTab({ args }: { args: string[] }) {
  if (args.length === 0) {
    return (
      <EmptyState
        icon={Users}
        message="No opponent arguments logged"
        sub="Add the opponent's likely arguments to build counter-strategy."
      />
    );
  }
  return (
    <div className="px-3 py-3 space-y-2">
      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-3">
        Anticipated opposing arguments
      </p>
      {args.map((arg, i) => (
        <div
          key={i}
          className="rounded-lg border border-red-100 bg-red-50/50 px-3 py-2.5"
        >
          <div className="flex gap-2">
            <CircleDot className="h-3 w-3 text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs text-gray-700 leading-relaxed">{arg}</p>
          </div>
        </div>
      ))}
      <button className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-200 py-2 text-xs text-gray-400 hover:border-red-300 hover:text-red-500 transition-colors mt-2">
        <Users className="h-3 w-3" />
        Add opponent argument
      </button>
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────

function EmptyState({
  icon: Icon,
  message,
  sub,
}: {
  icon: React.ElementType;
  message: string;
  sub: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <p className="text-sm font-medium text-gray-600">{message}</p>
      <p className="text-xs text-gray-400 mt-1 max-w-[180px]">{sub}</p>
    </div>
  );
}
