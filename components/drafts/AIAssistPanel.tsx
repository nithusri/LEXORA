"use client";

import { Sparkles, Target, Scale, PenLine, ChevronRight, BookOpen, AlertTriangle, FileText } from "lucide-react";

export function AIAssistPanel() {
  return (
    <div className="w-80 border-l border-gray-200 bg-gray-50 flex flex-col h-full hidden lg:flex">
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest">AI Assist</h3>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
           <p className="text-[11px] font-semibold text-gray-500 flex items-center gap-1.5 mb-3">
             <Target className="h-3.5 w-3.5" />
             Suggestions
           </p>
           
           <div className="space-y-3">
             {/* Suggestion 1 */}
             <div className="bg-purple-50 rounded-xl p-3 border border-purple-100 relative group cursor-pointer hover:shadow-sm transition-all">
                <div className="flex items-start gap-2 mb-1">
                   <Target className="h-4 w-4 text-purple-600 mt-0.5" />
                   <div>
                     <p className="text-[13px] font-bold text-purple-900">Strengthen Ground 3</p>
                     <p className="text-[11px] text-purple-700 leading-snug mt-0.5">Add more factual and legal justifications to make it stronger.</p>
                   </div>
                </div>
             </div>

             {/* Suggestion 2 */}
             <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100 relative group cursor-pointer hover:shadow-sm transition-all">
                <div className="flex items-start gap-2 mb-1">
                   <Scale className="h-4 w-4 text-indigo-600 mt-0.5" />
                   <div>
                     <p className="text-[13px] font-bold text-indigo-900">Add Supreme Court citation</p>
                     <p className="text-[11px] text-indigo-700 leading-snug mt-0.5">Include relevant judgments to support the grounds for bail.</p>
                   </div>
                </div>
             </div>

             {/* Suggestion 3 */}
             <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 relative group cursor-pointer hover:shadow-sm transition-all">
                <div className="flex items-start gap-2 mb-1">
                   <PenLine className="h-4 w-4 text-blue-600 mt-0.5" />
                   <div>
                     <p className="text-[13px] font-bold text-blue-900">Improve prayer section</p>
                     <p className="text-[11px] text-blue-700 leading-snug mt-0.5">Make the prayer specific and in line with precedents.</p>
                   </div>
                </div>
             </div>
           </div>
        </div>

        <div className="pt-2 space-y-2">
           <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">
              <div className="flex items-center gap-2">
                 <Sparkles className="h-3.5 w-3.5" />
                 <span className="text-xs font-semibold">Improve This Section</span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 opacity-70" />
           </button>
           
           <button className="w-full flex items-center justify-between p-2.5 rounded-lg border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors">
              <div className="flex items-center gap-2">
                 <BookOpen className="h-3.5 w-3.5" />
                 <span className="text-xs font-semibold">Add Case Law Support</span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 opacity-70" />
           </button>
           
           <button className="w-full flex items-center justify-between p-2.5 rounded-lg border border-green-200 text-green-700 bg-green-50 hover:bg-green-100 transition-colors">
              <div className="flex items-center gap-2">
                 <FileText className="h-3.5 w-3.5" />
                 <span className="text-xs font-semibold">Reformat to SC style</span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 opacity-70" />
           </button>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200 bg-white">
        <p className="text-[10px] text-gray-500 flex items-start gap-1.5 leading-snug">
           <AlertTriangle className="h-3 w-3 shrink-0 text-gray-400 mt-0.5" />
           AI suggestions are based on legal data and may need review.
        </p>
      </div>
    </div>
  );
}
