"use client";

import { X, FileText, File, Download, Settings, ChevronDown, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ExportDocumentModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [format, setFormat] = useState<"pdf" | "word">("pdf");
  const [courtFormat, setCourtFormat] = useState("Supreme Court");
  const [includeCover, setIncludeCover] = useState(true);
  const [addWatermark, setAddWatermark] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-gray-900/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slide-up">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                <Download className="h-5 w-5" />
             </div>
             <div>
                <h2 className="text-lg font-bold text-gray-900 leading-none">Export Document</h2>
                <p className="text-xs text-gray-500 mt-1 font-medium">Bail_Application_v2</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
             <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 bg-gray-50/50">
          
          {/* Format Selection */}
          <div>
             <p className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-3">Choose Format</p>
             <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setFormat("pdf")}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                    format === "pdf" ? "border-red-500 bg-red-50" : "border-gray-200 bg-white hover:border-red-200"
                  )}
                >
                   <FileText className={cn("h-8 w-8", format === "pdf" ? "text-red-500" : "text-gray-400")} />
                   <span className={cn("text-sm font-bold", format === "pdf" ? "text-red-700" : "text-gray-600")}>PDF Document</span>
                   {format === "pdf" && <CheckCircle2 className="absolute top-3 right-3 h-4 w-4 text-red-500" />}
                </button>
                <button 
                  onClick={() => setFormat("word")}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all relative",
                    format === "word" ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:border-blue-200"
                  )}
                >
                   <File className={cn("h-8 w-8", format === "word" ? "text-blue-500" : "text-gray-400")} />
                   <span className={cn("text-sm font-bold", format === "word" ? "text-blue-700" : "text-gray-600")}>Word Document</span>
                   {format === "word" && <CheckCircle2 className="absolute top-3 right-3 h-4 w-4 text-blue-500" />}
                </button>
             </div>
          </div>

          {/* Court Formatting */}
          <div>
             <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-gray-900 uppercase tracking-widest">Court Formatting</p>
                <button className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1">
                   <Settings className="h-3.5 w-3.5" /> Configure
                </button>
             </div>
             <div className="relative">
               <select
                 value={courtFormat}
                 onChange={(e) => setCourtFormat(e.target.value)}
                 className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
               >
                 <option value="Supreme Court">Supreme Court Guidelines</option>
                 <option value="High Court">High Court Standard</option>
                 <option value="Default">Default Formatting</option>
               </select>
               <ChevronDown className="absolute right-4 top-3.5 h-5 w-5 text-gray-400 pointer-events-none" />
             </div>
          </div>

          {/* Additional Options */}
          <div>
             <p className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-3">Options</p>
             <div className="space-y-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <label className="flex items-center justify-between cursor-pointer group">
                   <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">Include Cover Page</span>
                   <div className={cn("w-10 h-5.5 flex items-center rounded-full p-1 cursor-pointer transition-colors", includeCover ? "bg-blue-600" : "bg-gray-200")} onClick={() => setIncludeCover(!includeCover)}>
                      <div className={cn("bg-white w-4 h-4 rounded-full shadow-md transform transition-transform", includeCover ? "translate-x-4" : "")} />
                   </div>
                </label>
                <div className="h-px bg-gray-100" />
                <label className="flex items-center justify-between cursor-pointer group">
                   <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">Add Watermark (Draft)</span>
                   <div className={cn("w-10 h-5.5 flex items-center rounded-full p-1 cursor-pointer transition-colors", addWatermark ? "bg-blue-600" : "bg-gray-200")} onClick={() => setAddWatermark(!addWatermark)}>
                      <div className={cn("bg-white w-4 h-4 rounded-full shadow-md transform transition-transform", addWatermark ? "translate-x-4" : "")} />
                   </div>
                </label>
             </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-white flex justify-end gap-3">
           <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
              Cancel
           </button>
           <button 
             onClick={handleExport}
             disabled={isExporting}
             className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-sm hover:shadow transition-all disabled:opacity-70 flex items-center gap-2"
           >
              {isExporting ? "Exporting..." : "Export"}
           </button>
        </div>
      </div>
    </div>
  );
}
