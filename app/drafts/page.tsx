"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Sparkles, Download, Check, ChevronDown, Loader2, Save, Undo, Redo,
  Bold, Italic, Underline, List, ListOrdered, Link as LinkIcon, MessageSquare,
  CheckCircle2, PenLine, Clock
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DraftAnalysisPanel } from "@/components/drafts/DraftAnalysisPanel";
import { AIAssistPanel } from "@/components/drafts/AIAssistPanel";
import { cn } from "@/lib/utils";

const CASE_TYPES = [
  "Bail Application",
  "Legal Notice",
  "Writ Petition (Art. 226)",
  "Civil Plaint",
];

const COURTS = [
  "Supreme Court of India",
  "High Court",
  "District & Sessions Court",
  "Family Court",
];

function DraftsUI() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  const preType = typeParam === "notice" ? "Legal Notice" : typeParam === "petition" ? "Writ Petition (Art. 226)" : "Bail Application";

  const [caseType, setCaseType] = useState(preType);
  const [court, setCourt] = useState("High Court");
  const [clientName, setClientName] = useState("");
  const [facts, setFacts] = useState("");
  const [relief, setRelief] = useState("");
  
  const [generating, setGenerating] = useState(false);

  const [editedDraft, setEditedDraft] = useState(`IN THE HIGH COURT OF _______________
CRIMINAL MISCELLANEOUS APPLICATION NO. ____ OF 2024
IN
CRIMINAL CASE NO. ________ OF 2024

[CLIENT NAME]                                      ...APPLICANT
                               VERSUS
STATE OF _________                                 ...RESPONDENT
_________________________________________________________________
BAIL APPLICATION

1. Introduction
The present application is filed on behalf of the Applicant seeking bail in connection with the above-mentioned case.

2. Facts of Case
The brief facts of the case, as gathered from the case record and FIR, are as under:
...

3. Grounds for Bail
The Applicant submits that:
...

4. Legal Provisions
The present application is maintainable under the following legal provisions:
...

5. Prayer
In view of the facts and circumstances stated above, it is most respectfully prayed that this Hon'ble Court may be pleased to:
...`);

  const [rightPanelMode, setRightPanelMode] = useState<"analysis" | "assist">("analysis");

  const handleGenerate = async () => {
    if (!caseType || !court) return;
    setGenerating(true);

    try {
      const res = await fetch("/api/drafts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseType,
          court,
          clientName: clientName || "[CLIENT NAME]",
          opponentName: "STATE",
          facts: facts || "Generated facts",
          relief: relief || "Grant bail in the interest of justice.",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEditedDraft(data.content);
      } else {
        alert("Failed to generate draft");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
      setRightPanelMode("analysis");
    }
  };

  const handleSaveDraft = async () => {
    const authUser = JSON.parse(localStorage.getItem("lexora_auth_user") || "{}");
    if (!authUser.email) return;

    try {
      const res = await fetch("/api/drafts/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${caseType} - ${clientName || "Untitled"}`,
          content: editedDraft,
          type: caseType,
          court: court,
          userId: authUser.email,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Draft saved to Database successfully!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppShell 
      title="AI Drafting Engine" 
      noPadding
      actions={
        <div className="flex items-center gap-2">
          <button onClick={handleSaveDraft} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50">
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50">
            <Clock className="h-3.5 w-3.5" /> History
          </button>
        </div>
      }
    >
      <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-gray-50">
      
      {/* Left Panel: INPUT */}
      <div className="w-80 flex-col bg-white border-r border-gray-200 overflow-y-auto hidden md:flex shrink-0">
         <div className="px-5 py-4 border-b border-gray-100">
           <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest text-blue-600">Input</h3>
         </div>
         <div className="p-5 space-y-5">
            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Case Type</label>
              <div className="relative">
                <select
                  value={caseType}
                  onChange={(e) => setCaseType(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  {CASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Court</label>
              <div className="relative">
                <select
                  value={court}
                  onChange={(e) => setCourt(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  {COURTS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Client Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Arjun Sharma"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Facts</label>
              <textarea
                value={facts}
                onChange={(e) => setFacts(e.target.value)}
                rows={5}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-[13px] text-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
              <p className="text-[10px] text-green-600 font-semibold mt-1 flex items-center gap-1">
                 <Check className="h-3 w-3" /> 12 items extracted
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Relief Sought</label>
              <textarea
                value={relief}
                onChange={(e) => setRelief(e.target.value)}
                rows={4}
                placeholder="e.g. Grant bail in the interest of justice and fairness."
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
              <p className="text-right text-[10px] text-gray-400 mt-1">0/500</p>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating || !caseType || !court}
              className="flex items-center justify-center gap-2 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-40 shadow-sm shadow-blue-200 mt-2"
            >
              {generating ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Generating…</>
              ) : (
                <><Sparkles className="h-4 w-4" /> Generate Draft</>
              )}
            </button>
            <p className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-1">
               <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
               Your data is secure and confidential.
            </p>
         </div>
      </div>

      {/* Center Panel: OUTPUT EDITOR */}
      <div className="flex-1 min-w-0 flex flex-col bg-gray-50/50 relative overflow-hidden">
        {/* Editor Toolbar matching Page 6 */}
        <div className="px-4 py-2 border-b border-gray-200 bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg border border-gray-200">
             <button 
                onClick={() => setRightPanelMode("analysis")}
                className={cn("px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all", rightPanelMode === "analysis" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700")}
             >
                <PenLine className="h-3.5 w-3.5" /> Edit Draft
             </button>
             <button 
                onClick={() => setRightPanelMode("assist")}
                className={cn("px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all", rightPanelMode === "assist" ? "bg-white text-indigo-700 shadow-sm" : "text-gray-500 hover:text-gray-700")}
             >
                <Sparkles className="h-3.5 w-3.5" /> AI Assist
             </button>
             <div className="w-px h-4 bg-gray-300 mx-1" />
             <button className="px-3 py-1.5 text-xs font-semibold rounded-md text-gray-500 hover:text-gray-700 flex items-center gap-1.5">
                <span className="font-serif">T</span> Format
             </button>
             <button onClick={() => window.print()} className="px-3 py-1.5 text-xs font-semibold rounded-md text-red-600 hover:text-red-700 flex items-center gap-1.5">
                <Download className="h-3.5 w-3.5" /> Export PDF
             </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1.5 text-gray-400 hover:text-gray-600"><Undo className="h-4 w-4" /></button>
            <button className="p-1.5 text-gray-400 hover:text-gray-600"><Redo className="h-4 w-4" /></button>
          </div>
        </div>

        {/* Text formatting toolbar */}
        <div className="px-6 py-2 border-b border-gray-200 bg-white flex items-center gap-1 shrink-0">
           <div className="relative">
             <select className="appearance-none bg-transparent text-sm text-gray-700 py-1 pl-2 pr-6 border border-transparent hover:bg-gray-100 rounded focus:outline-none">
               <option>Normal</option>
               <option>Heading 1</option>
               <option>Heading 2</option>
             </select>
             <ChevronDown className="absolute right-1 top-2 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
           </div>
           <div className="h-4 w-px bg-gray-300 mx-2" />
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><Bold className="h-4 w-4" /></button>
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><Italic className="h-4 w-4" /></button>
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><Underline className="h-4 w-4" /></button>
           <div className="h-4 w-px bg-gray-300 mx-2" />
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><List className="h-4 w-4" /></button>
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><ListOrdered className="h-4 w-4" /></button>
           <div className="h-4 w-px bg-gray-300 mx-2" />
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><LinkIcon className="h-4 w-4" /></button>
           <button className="p-1 text-gray-600 hover:bg-gray-100 rounded"><MessageSquare className="h-4 w-4" /></button>
           <div className="ml-auto flex items-center gap-1.5">
              <span className="text-xs text-gray-400">Words: 1,248</span>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
           </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-100 flex justify-center">
          <div className="w-full max-w-3xl bg-white shadow-md border border-gray-200 min-h-[800px] flex flex-col">
             <textarea
                value={editedDraft}
                onChange={(e) => setEditedDraft(e.target.value)}
                className="w-full h-full flex-1 resize-none border-0 bg-transparent p-10 font-mono text-[13px] text-gray-800 leading-relaxed focus:outline-none"
             />
          </div>
        </div>

        {/* Editor Footer */}
        <div className="px-4 py-2 border-t border-gray-200 bg-white flex items-center gap-4 text-[11px] text-gray-500 shrink-0">
           <span>Page 1 of 6</span>
           <span className="w-px h-3 bg-gray-300" />
           <span>English (India)</span>
           <span className="w-px h-3 bg-gray-300" />
           <span className="flex items-center gap-1">Draft saved 2 mins ago <Check className="h-3 w-3 text-green-500" /></span>
        </div>
      </div>

      {/* Right Panel: ANALYSIS or AI ASSIST */}
      {rightPanelMode === "analysis" ? <DraftAnalysisPanel /> : <AIAssistPanel />}
      
      </div>
    </AppShell>
  );
}

export default function DraftsPage() {
  return (
    <AuthGuard>
      <Suspense fallback={<div className="flex h-64 items-center justify-center text-gray-400 text-sm">Loading…</div>}>
        <DraftsUI />
      </Suspense>
    </AuthGuard>
  );
}
