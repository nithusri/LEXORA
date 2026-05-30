"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileText,
  Sparkles,
  Download,
  Copy,
  Check,
  ChevronDown,
  Loader2,
  Plus,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { MOCK_DRAFTS } from "@/lib/mock-data";
import { generateDraftContent } from "@/lib/mock-ai";
import { Badge } from "@/components/ui/index";
import { cn } from "@/lib/utils";

const CASE_TYPES = [
  "Bail Application (Regular)",
  "Bail Application (Anticipatory)",
  "Legal Notice",
  "Writ Petition (Art. 226)",
  "Civil Plaint",
  "Written Statement",
  "Affidavit",
  "Vakalatnama",
  "Application for Interim Stay",
  "Consumer Complaint",
  "Divorce Petition",
  "Property Partition Suit",
];

const COURTS = [
  "Supreme Court of India",
  "High Court of Bombay",
  "High Court of Delhi",
  "High Court of Madras",
  "High Court of Karnataka",
  "High Court of Calcutta",
  "High Court of Allahabad",
  "District & Sessions Court",
  "Metropolitan Magistrate Court",
  "Family Court",
  "Consumer Forum",
  "Labour Court",
];

type SavedDraft = {
  id: string;
  title: string;
  type: string;
  court: string;
  content: string;
  status: string;
  updatedAt: string;
};

function DraftsUI() {
  const searchParams = useSearchParams();
  const preType = searchParams.get("type") === "bail" ? "Bail Application (Regular)" : "";

  const [caseType, setCaseType] = useState(preType);
  const [court, setCourt] = useState("");
  const [clientName, setClientName] = useState("");
  const [opponentName, setOpponentName] = useState("");
  const [facts, setFacts] = useState("");
  const [relief, setRelief] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState("");
  const [editedDraft, setEditedDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedDrafts, setSavedDrafts] = useState<SavedDraft[]>(
    MOCK_DRAFTS.map((d) => ({ ...d, content: d.content }))
  );
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);

  const selectedDraft = savedDrafts.find((d) => d.id === selectedDraftId);

  const handleGenerate = async () => {
    if (!caseType || !court || !facts) return;
    setGenerating(true);
    setGeneratedDraft("");
    setEditedDraft("");

    await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));

    const content = generateDraftContent({
      caseType,
      court,
      clientName: clientName || "[Client Name]",
      opponentName: opponentName || "[Opponent Name]",
      facts,
      relief: relief || "[Relief as prayed]",
    });

    setGeneratedDraft(content);
    setEditedDraft(content);
    setGenerating(false);
  };

  const handleSave = () => {
    const newDraft: SavedDraft = {
      id: `draft-${Date.now()}`,
      title: `${caseType} — ${clientName || "Client"}`,
      type: caseType,
      court,
      content: editedDraft,
      status: "Draft",
      updatedAt: "Just now",
    };
    setSavedDrafts((prev) => [newDraft, ...prev]);
    setSelectedDraftId(newDraft.id);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(editedDraft || selectedDraft?.content || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = () => {
    const content = editedDraft || selectedDraft?.content || "";
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lexora AI — Legal Draft</title>
        <style>
          body { font-family: "Times New Roman", serif; font-size: 12pt; line-height: 1.6; margin: 2cm; color: #000; }
          pre { white-space: pre-wrap; font-family: "Times New Roman", serif; font-size: 12pt; }
          @media print { body { margin: 1.5cm; } }
        </style>
      </head>
      <body>
        <pre>${content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <script>window.onload = () => { window.print(); }<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Saved Drafts sidebar */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Saved Drafts</h2>
              <span className="text-[11px] text-gray-400">{savedDrafts.length}</span>
            </div>
            <div className="divide-y divide-gray-50 max-h-[420px] overflow-y-auto">
              {savedDrafts.map((d) => (
                <button
                  key={d.id}
                  onClick={() => { setSelectedDraftId(d.id); setGeneratedDraft(""); setEditedDraft(""); }}
                  className={cn(
                    "w-full flex items-start gap-3 px-4 py-3 text-left transition-colors",
                    selectedDraftId === d.id ? "bg-blue-50" : "hover:bg-gray-50"
                  )}
                >
                  <div className="h-7 w-7 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="h-3.5 w-3.5 text-violet-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-xs font-semibold truncate", selectedDraftId === d.id ? "text-blue-700" : "text-gray-900")}>
                      {d.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <p className="text-[11px] text-gray-400">{d.updatedAt}</p>
                    </div>
                  </div>
                  <Badge variant={d.status === "Ready for Review" ? "green" : "default"} className="shrink-0 mt-0.5">
                    {d.status}
                  </Badge>
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-gray-100">
              <button
                onClick={() => { setSelectedDraftId(null); setGeneratedDraft(""); setEditedDraft(""); }}
                className="flex items-center gap-2 w-full rounded-lg border border-dashed border-gray-300 px-3 py-2 text-xs font-medium text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
              >
                <Plus className="h-3.5 w-3.5" />
                New draft
              </button>
            </div>
          </div>
        </div>

        {/* Main panel */}
        <div className="space-y-4">
          {selectedDraft && !generatedDraft ? (
            /* View saved draft */
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">{selectedDraft.title}</h2>
                  <p className="text-xs text-gray-500">{selectedDraft.court} · {selectedDraft.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleCopy} className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                    {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm">
                    <Download className="h-3.5 w-3.5" />
                    Export PDF
                  </button>
                </div>
              </div>
              <textarea
                value={selectedDraft.content}
                onChange={(e) => setSavedDrafts((prev) => prev.map((d) => d.id === selectedDraft.id ? { ...d, content: e.target.value } : d))}
                className="w-full min-h-[520px] resize-none border-0 bg-white p-6 font-mono text-xs text-gray-800 leading-relaxed focus:outline-none"
              />
            </div>
          ) : (
            <>
              {/* Generator form */}
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm font-semibold text-gray-900">AI Draft Generator</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Fill in the details and let AI generate a professional legal draft</p>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        Document Type <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={caseType}
                          onChange={(e) => setCaseType(e.target.value)}
                          className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-8 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select document type…</option>
                          {CASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        Court / Forum <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={court}
                          onChange={(e) => setCourt(e.target.value)}
                          className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-8 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select court…</option>
                          {COURTS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Client / Petitioner Name</label>
                      <input
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Rajesh Kumar"
                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Opposite Party</label>
                      <input
                        value={opponentName}
                        onChange={(e) => setOpponentName(e.target.value)}
                        placeholder="e.g. State of Maharashtra"
                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Brief Facts of the Case <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={facts}
                      onChange={(e) => setFacts(e.target.value)}
                      rows={4}
                      placeholder="Describe the key facts: what happened, when, where, and the parties involved. Include any relevant dates, sections invoked, or background information…"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Relief Sought</label>
                    <textarea
                      value={relief}
                      onChange={(e) => setRelief(e.target.value)}
                      rows={2}
                      placeholder="What relief do you seek? e.g. Grant bail, Quash FIR, Award compensation of ₹X…"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <button
                    onClick={handleGenerate}
                    disabled={generating || !caseType || !court || !facts}
                    className="flex items-center justify-center gap-2 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating legal draft…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate with AI
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Generated draft */}
              {generatedDraft && (
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden animate-fade-up">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500" />
                      <h3 className="text-sm font-semibold text-gray-900">Generated Draft</h3>
                      <Badge variant="green">AI Generated</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={handleSave} className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                        Save
                      </button>
                      <button onClick={handleCopy} className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                        {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? "Copied!" : "Copy"}
                      </button>
                      <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm">
                        <Download className="h-3.5 w-3.5" />
                        Export PDF
                      </button>
                    </div>
                  </div>
                  <div className="p-1">
                    <textarea
                      value={editedDraft}
                      onChange={(e) => setEditedDraft(e.target.value)}
                      className="w-full min-h-[520px] resize-y rounded-lg border-0 bg-white p-5 font-mono text-xs text-gray-800 leading-relaxed focus:outline-none"
                    />
                  </div>
                  <div className="px-5 py-3 border-t border-gray-100 bg-gray-50">
                    <p className="text-[11px] text-gray-400">
                      ⚠️ This is an AI-generated draft. Review all placeholders (marked with ___) and verify accuracy before filing.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DraftsPage() {
  return (
    <AppShell title="Draft Generator" subtitle="AI-powered legal document drafting">
      <Suspense fallback={<div className="flex h-64 items-center justify-center text-gray-400 text-sm">Loading…</div>}>
        <DraftsUI />
      </Suspense>
    </AppShell>
  );
}
