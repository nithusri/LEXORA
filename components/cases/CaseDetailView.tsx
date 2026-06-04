"use client";

import { useState } from "react";
import { PanelLeft, PanelRight, LayoutTemplate, LayoutDashboard, Database, FileText, FolderOpen, BookOpen, Clock, Sparkles, Search, CheckCircle2 } from "lucide-react";
import { CaseHeader } from "./CaseHeader";
import { CaseMemoryPanel } from "./CaseMemoryPanel";
import { AIWorkspacePanel } from "./AIWorkspacePanel";
import { LegalIntelligencePanel } from "./LegalIntelligencePanel";
import { AIChatPanel } from "./AIChatPanel";
import { cn } from "@/lib/utils";
import type { CaseDetail } from "@/lib/case-types";

const CASE_NAV = [
  { id: "dashboard", label: "Case Dashboard", icon: LayoutDashboard },
  { id: "memory", label: "Case Memory", icon: Database },
  { id: "drafts", label: "Drafts", icon: FileText },
  { id: "documents", label: "Documents", icon: FolderOpen },
  { id: "hearing", label: "Hearing Notes", icon: BookOpen },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "chat", label: "AI Chat", icon: Sparkles },
  { id: "research", label: "Legal Research", icon: Search },
];

export function CaseDetailView({ caseDetail }: { caseDetail: CaseDetail }) {
  const [showMemory, setShowMemory] = useState(true);
  const [showIntelligence, setShowIntelligence] = useState(true);
  const [viewMode, setViewMode] = useState<"workspace" | "chat">("workspace");

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-50">
      {/* Case header */}
      <CaseHeader caseDetail={caseDetail} />

      {/* Toolbar */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-b border-gray-200">
        <div className="flex items-center p-0.5 bg-gray-100 rounded-lg mr-2">
           <button 
             onClick={() => setViewMode("workspace")}
             className={cn("px-3 py-1 text-xs font-semibold rounded-md transition-all", viewMode === "workspace" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700")}
           >
             Workspace
           </button>
           <button 
             onClick={() => setViewMode("chat")}
             className={cn("flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-md transition-all", viewMode === "chat" ? "bg-white shadow-sm text-indigo-700" : "text-gray-500 hover:text-gray-700")}
           >
             <Sparkles className="h-3 w-3" />
             AI Chat
           </button>
        </div>

        {viewMode === "workspace" && (
          <>
            <button
              onClick={() => setShowMemory((s) => !s)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                showMemory
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              )}
              title="Toggle Case Memory panel"
            >
              <PanelLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Memory</span>
            </button>

            <button
              onClick={() => setShowIntelligence((s) => !s)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                showIntelligence
                  ? "bg-green-50 text-green-700"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              )}
              title="Toggle Legal Intelligence panel"
            >
              <PanelRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Intelligence</span>
            </button>
          </>
        )}

        {/* Client chip */}
        <div className="hidden md:flex items-center gap-1.5 ml-auto mr-2 pl-2 border-l border-gray-200">
          <div className="h-5 w-5 rounded-full bg-blue-100 flex items-center justify-center text-[9px] font-bold text-blue-700 shrink-0">
            {caseDetail.client.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-gray-500 truncate max-w-[120px]">{caseDetail.client}</span>
        </div>

        {viewMode === "workspace" && (
          <button
            onClick={() => {
              setShowMemory(true);
              setShowIntelligence(true);
            }}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            title="Reset to 3-column layout"
          >
            <LayoutTemplate className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}
      </div>

      {/* Main Workspace Area */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        
        {viewMode === "chat" ? (
          <>
            {/* Global Case Navigation Sidebar (Page 7) */}
            <div className="w-56 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
               <div className="p-4 border-b border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">CASE</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{caseDetail.title}</p>
                  <p className="text-xs text-gray-500 truncate">{caseDetail.type}</p>
                  <div className="inline-flex mt-2 items-center gap-1 px-2 py-0.5 rounded bg-green-50 text-green-700 text-[10px] font-bold">
                    <CheckCircle2 className="h-3 w-3" /> Active
                  </div>
               </div>
               <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
                  {CASE_NAV.map((nav) => (
                    <button
                      key={nav.id}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left",
                        nav.id === "chat" ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <nav.icon className={cn("h-4 w-4", nav.id === "chat" ? "text-indigo-600" : "text-gray-400")} />
                      {nav.label}
                    </button>
                  ))}
               </nav>
            </div>
            {/* AI Chat Panel */}
            <div className="flex-1 min-w-0">
               <AIChatPanel caseDetail={caseDetail} />
            </div>
          </>
        ) : (
          <>
            {/* Left: Case Memory (Page 4) */}
            {showMemory && (
              <div className="w-56 lg:w-64 xl:w-72 shrink-0 flex-col overflow-hidden hidden md:flex border-r border-gray-200">
                <CaseMemoryPanel memory={caseDetail.memory} />
              </div>
            )}

            {/* Center: AI Workspace */}
            <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
              <AIWorkspacePanel caseDetail={caseDetail} />
            </div>

            {/* Right: Legal Intelligence */}
            {showIntelligence && (
              <div className="w-60 lg:w-72 xl:w-80 shrink-0 flex-col overflow-hidden hidden lg:flex border-l border-gray-200">
                <LegalIntelligencePanel intelligence={caseDetail.intelligence} />
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
