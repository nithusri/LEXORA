"use client";

import { CheckCircle2, AlertTriangle, ShieldCheck, Scale, ChevronRight } from "lucide-react";

export function DraftAnalysisPanel() {
  return (
    <div className="w-80 border-l border-gray-200 bg-gray-50 flex flex-col h-full hidden lg:flex">
      <div className="px-5 py-4 border-b border-gray-200 bg-white">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Draft Analysis</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Formatting Check */}
        <div className="bg-green-50/50 rounded-xl p-4 border border-green-100">
          <div className="flex gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-gray-900 mb-0.5">Formatting Check</p>
              <p className="text-[11px] font-semibold text-green-700 mb-1">Passed</p>
              <p className="text-[11px] text-gray-500 leading-snug">All formatting and structure checks passed.</p>
            </div>
          </div>
        </div>

        {/* Missing Clause */}
        <div className="bg-green-50/50 rounded-xl p-4 border border-green-100">
          <div className="flex gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-gray-900 mb-0.5">Missing Clause</p>
              <p className="text-[11px] font-semibold text-green-700 mb-1">None</p>
              <p className="text-[11px] text-gray-500 leading-snug">All essential clauses are present.</p>
            </div>
          </div>
        </div>

        {/* Risk Flag */}
        <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-100">
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-gray-900 mb-0.5">Risk</p>
              <p className="text-[11px] font-semibold text-amber-700 mb-1 leading-snug">Section 37 NDPS strict interpretation</p>
              <p className="text-[11px] text-gray-500 leading-snug mb-2">Bail may be restricted due to NDPS Act Section 37.</p>
              <button className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View Details <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Confidence Score */}
        <div className="bg-indigo-50/30 rounded-xl p-4 border border-indigo-100 mt-2">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <span className="text-sm font-bold text-gray-900">Confidence Score</span>
          </div>
          <div className="mb-2">
            <span className="text-3xl font-bold text-indigo-700">82%</span>
          </div>
          <div className="h-2 w-full bg-indigo-100 rounded-full overflow-hidden mb-3">
            <div className="h-full bg-indigo-600 rounded-full w-[82%]" />
          </div>
          <p className="text-[10px] text-gray-500 leading-snug">Based on case facts, laws, and similar precedents.</p>
        </div>

        <button className="w-full flex items-center justify-center gap-2 p-3 mt-4 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
          <Scale className="h-4 w-4" />
          <span className="text-xs font-semibold">View Similar Cases</span>
        </button>
      </div>
    </div>
  );
}
