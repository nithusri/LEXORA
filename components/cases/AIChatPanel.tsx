"use client";

import { useState } from "react";
import { Sparkles, Send, FileText, Scale, ShieldCheck, Search, ChevronRight, PenLine, FileBadge } from "lucide-react";
import type { CaseDetail } from "@/lib/case-types";

const COMMANDS = [
  {
    cmd: "/draft bail application",
    desc: "Generate a bail application based on case facts",
    icon: PenLine,
    color: "bg-purple-50 text-purple-600",
  },
  {
    cmd: "/summarize FIR",
    desc: "Get a concise summary of the FIR",
    icon: FileText,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    cmd: "/add legal grounds",
    desc: "Add strong legal grounds for bail",
    icon: Scale,
    color: "bg-amber-50 text-amber-600",
  },
  {
    cmd: "/find precedent",
    desc: "Find similar cases and legal precedents",
    icon: Search,
    color: "bg-blue-50 text-blue-600",
  },
  {
    cmd: "/check errors",
    desc: "Check draft for legal and formatting issues",
    icon: ShieldCheck,
    color: "bg-red-50 text-red-600",
  },
];

export function AIChatPanel({ caseDetail }: { caseDetail: CaseDetail }) {
  const [input, setInput] = useState("");

  return (
    <div className="flex h-full overflow-hidden bg-white">
      {/* Center Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center">
          <div className="w-full flex items-center px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 transition-all">
            <span className="text-gray-400 mr-2">/</span>
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI anything about this case..."
              className="w-full bg-transparent border-none focus:outline-none text-sm text-gray-900 placeholder:text-gray-500"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-gray-900">AI Assistant</h2>
            </div>
            <p className="text-sm text-gray-600 mb-8 leading-relaxed">
              Hello! I can help you draft documents, analyze case facts, find legal precedents, and much more.
            </p>
            
            <p className="text-[11px] font-bold text-gray-900 uppercase tracking-wider mb-4">
              Try these commands:
            </p>
            
            <div className="space-y-3">
              {COMMANDS.map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={() => setInput(cmd.cmd)}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-white hover:border-blue-200 hover:shadow-sm transition-all group text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${cmd.color}`}>
                      <cmd.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {cmd.cmd}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {cmd.desc}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className="max-w-3xl mx-auto relative">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type / to see commands or ask anything..."
              className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 shadow-sm"
            />
            <button className="absolute right-2 top-2 h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white hover:bg-indigo-700 transition-colors">
              <Send className="h-4 w-4 ml-0.5" />
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-3 flex items-center justify-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            AI responses may contain errors. Please verify important information.
          </p>
        </div>
      </div>

      {/* Right Sidebar: Context & Quick Access */}
      <div className="hidden lg:flex w-80 flex-col bg-gray-50 overflow-y-auto">
        <div className="p-5">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Case Context</h3>
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
            <div>
              <p className="text-[11px] text-gray-500 mb-0.5">Case Name</p>
              <p className="text-sm font-bold text-gray-900">{caseDetail.title}</p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500 mb-0.5">Case Type</p>
              <p className="text-sm font-medium text-gray-900">{caseDetail.type.split("—")[1]?.trim() || caseDetail.type}</p>
            </div>
            {caseDetail.firNumber && (
              <div>
                <p className="text-[11px] text-gray-500 mb-0.5">FIR No.</p>
                <p className="text-sm font-medium text-gray-900">{caseDetail.firNumber}</p>
              </div>
            )}
            {caseDetail.policeStation && (
              <div>
                <p className="text-[11px] text-gray-500 mb-0.5">Police Station</p>
                <p className="text-sm font-medium text-gray-900">{caseDetail.policeStation}</p>
              </div>
            )}
            <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-2">
              View Full Case Details <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="p-5 pt-0">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Quick Access</h3>
          <div className="bg-white rounded-xl border border-gray-200 p-2">
            <button className="w-full flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left group">
              <FileBadge className="h-4 w-4 text-gray-400 mt-0.5 group-hover:text-blue-600" />
              <div>
                <p className="text-xs font-bold text-gray-900 group-hover:text-blue-600">Latest Draft</p>
                <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">Bail Application (v2)</p>
                <p className="text-[10px] text-gray-400 mt-1">Updated 2 hours ago</p>
              </div>
            </button>
            <div className="h-px bg-gray-100 mx-3" />
            <button className="w-full flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left group">
              <FileText className="h-4 w-4 text-red-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-gray-900 group-hover:text-red-600">FIR Document</p>
                <p className="text-[11px] text-gray-500 mt-0.5">FIR_245_2024.pdf</p>
              </div>
            </button>
            <div className="h-px bg-gray-100 mx-3" />
            <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors text-left group">
               <span className="text-xs font-semibold text-blue-600 group-hover:text-blue-700">Open Case Dashboard</span>
               <ChevronRight className="h-3.5 w-3.5 text-blue-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
