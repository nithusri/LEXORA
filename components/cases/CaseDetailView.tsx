"use client";

// ============================================================
// components/cases/CaseDetailView.tsx
// Client component — owns panel visibility state.
// Assembled from CaseHeader + three panel components.
// ============================================================

import { useState } from "react";
import { PanelLeft, PanelRight, LayoutTemplate } from "lucide-react";
import { CaseHeader } from "./CaseHeader";
import { CaseMemoryPanel } from "./CaseMemoryPanel";
import { AIWorkspacePanel } from "./AIWorkspacePanel";
import { LegalIntelligencePanel } from "./LegalIntelligencePanel";
import { cn } from "@/lib/utils";
import type { CaseDetail } from "@/lib/case-types";

export function CaseDetailView({ caseDetail }: { caseDetail: CaseDetail }) {
  const [showMemory, setShowMemory] = useState(true);
  const [showIntelligence, setShowIntelligence] = useState(true);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-50">
      {/* Case header */}
      <CaseHeader caseDetail={caseDetail} />

      {/* Toolbar */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-b border-gray-200">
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

        {/* Client chip */}
        <div className="hidden md:flex items-center gap-1.5 ml-auto mr-2 pl-2 border-l border-gray-200">
          <div className="h-5 w-5 rounded-full bg-blue-100 flex items-center justify-center text-[9px] font-bold text-blue-700 shrink-0">
            {caseDetail.client.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-gray-500 truncate max-w-[120px]">{caseDetail.client}</span>
        </div>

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
      </div>

      {/* Three-column workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left: Case Memory — hidden on mobile, collapsible on desktop */}
        {showMemory && (
          <div className="w-56 lg:w-64 xl:w-72 shrink-0 flex-col overflow-hidden hidden md:flex border-r border-gray-200">
            <CaseMemoryPanel memory={caseDetail.memory} />
          </div>
        )}

        {/* Center: AI Workspace — always visible, takes remaining space */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <AIWorkspacePanel caseDetail={caseDetail} />
        </div>

        {/* Right: Legal Intelligence — hidden on mobile/tablet, collapsible on desktop */}
        {showIntelligence && (
          <div className="w-60 lg:w-72 xl:w-80 shrink-0 flex-col overflow-hidden hidden lg:flex border-l border-gray-200">
            <LegalIntelligencePanel intelligence={caseDetail.intelligence} />
          </div>
        )}
      </div>
    </div>
  );
}
