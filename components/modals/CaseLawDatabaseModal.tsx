"use client";

import { X, Search, Filter, BookmarkPlus, ExternalLink, ShieldCheck, Scale, CheckCircle2, Sparkles } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const MOCK_RESULTS = [
  {
    id: 1,
    title: "Rajesh Ranjan vs State of Bihar",
    court: "Supreme Court of India",
    date: "2000-12-14",
    citation: "(2000) 9 SCC 222",
    summary: "Bail should not be denied solely based on the severity of the alleged offense if there is no risk of flight or witness tampering.",
    relevance: 95,
    tags: ["Bail", "Severity of Offense", "Witness Tampering"],
  },
  {
    id: 2,
    title: "Arnesh Kumar vs State of Bihar",
    court: "Supreme Court of India",
    date: "2014-07-02",
    citation: "(2014) 8 SCC 273",
    summary: "Guidelines for arrest under Section 498A IPC; emphasizes that arrest should be the exception, not the rule.",
    relevance: 88,
    tags: ["Arrest Guidelines", "Section 498A IPC"],
  },
  {
    id: 3,
    title: "Sanjay Chandra vs CBI",
    court: "Supreme Court of India",
    date: "2011-11-23",
    citation: "(2012) 1 SCC 40",
    summary: "The object of bail is to secure the appearance of the accused person at his trial by reasonable amount of bail.",
    relevance: 82,
    tags: ["Object of Bail", "Economic Offences"],
  }
];

export function CaseLawDatabaseModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("Bail principles NDPS");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-gray-900/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[85vh] animate-slide-up">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50 shrink-0">
          <div className="flex items-center gap-2.5">
             <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <Scale className="h-4 w-4" />
             </div>
             <div>
                <h2 className="text-base font-bold text-gray-900 leading-none">Case Law Database</h2>
                <p className="text-[11px] text-gray-500 mt-1 font-medium">Search across 5M+ Supreme Court and High Court judgments</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors">
             <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 pb-4 shrink-0 bg-white border-b border-gray-100">
          <div className="flex gap-3">
             <div className="relative flex-1">
               <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                 <Search className="h-4 w-4 text-gray-400" />
               </div>
               <input
                 type="text"
                 value={query}
                 onChange={(e) => setQuery(e.target.value)}
                 placeholder="Search case laws, acts, or legal concepts..."
                 className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all"
               />
               <div className="absolute inset-y-0 right-0 pr-2 flex items-center">
                  <button className="px-3 py-1 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-600 shadow-sm flex items-center gap-1.5 hover:bg-gray-50">
                     <Filter className="h-3.5 w-3.5" /> Filters
                  </button>
               </div>
             </div>
             <button className="px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-sm hover:shadow transition-all">
                Search
             </button>
          </div>
          <div className="flex items-center gap-2 mt-4 text-[11px] font-medium">
             <span className="text-gray-500">Suggested:</span>
             <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 cursor-pointer">Anticipatory Bail</span>
             <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 cursor-pointer">NDPS Act Sec 37</span>
             <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 cursor-pointer">Quashing of FIR</span>
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-6 flex gap-6">
           {/* Left: Results List */}
           <div className="flex-1 space-y-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">Search Results</p>
              
              {MOCK_RESULTS.map((result, idx) => (
                 <div key={result.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-md transition-all group cursor-pointer">
                    <div className="flex justify-between items-start gap-4 mb-2">
                       <h3 className="text-[15px] font-bold text-gray-900 group-hover:text-blue-600 leading-snug">{result.title}</h3>
                       <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold shrink-0">
                          <ShieldCheck className="h-3 w-3" /> {result.relevance}% Match
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3 text-[11px] font-medium text-gray-500">
                       <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">{result.court}</span>
                       <span>•</span>
                       <span>{result.date}</span>
                       <span>•</span>
                       <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-700">{result.citation}</span>
                    </div>
                    
                    <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-2">
                       {result.summary}
                    </p>
                    
                    <div className="flex items-center justify-between">
                       <div className="flex gap-1.5">
                          {result.tags.map(tag => (
                             <span key={tag} className="px-2 py-1 rounded-md bg-gray-100 text-gray-600 text-[10px] font-medium border border-gray-200">
                                {tag}
                             </span>
                          ))}
                       </div>
                       <div className="flex gap-2">
                          <button className="h-8 w-8 rounded-lg border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 hover:text-gray-900">
                             <BookmarkPlus className="h-4 w-4" />
                          </button>
                          <button className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100">
                             <ExternalLink className="h-4 w-4" />
                          </button>
                       </div>
                    </div>
                 </div>
              ))}
           </div>
           
           {/* Right: AI Insights Panel */}
           <div className="w-64 shrink-0 hidden md:block">
              <div className="bg-gradient-to-b from-indigo-50 to-white rounded-xl border border-indigo-100 p-5 h-full">
                 <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest">AI Summary</h3>
                 </div>
                 <p className="text-xs text-gray-700 leading-relaxed mb-4">
                    Based on your query, the Supreme Court consistently holds that bail is the rule and jail is the exception, even in serious offenses, provided there is no flight risk.
                 </p>
                 <div className="space-y-2">
                    <div className="flex items-start gap-2 bg-white rounded-lg p-3 border border-indigo-50 shadow-sm">
                       <CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5" />
                       <p className="text-[11px] text-gray-600 leading-snug">Focus on "flight risk" and "tampering with evidence" in your arguments.</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
        
      </div>
    </div>
  );
}
