"use client";

import { useEffect, useState, useRef } from "react";
import {
  Upload,
  FileText,
  Eye,
  Sparkles,
  Loader2,
  X,
  CheckCircle2,
  FolderOpen,
  Download,
  AlertCircle,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge } from "@/components/ui/index";
import { LegalMarkdown } from "@/components/chat/markdown";
import { cn } from "@/lib/utils";

type UploadedDoc = {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  summary?: string;
  file?: File;
  status: "ready" | "analyzing" | "analyzed";
};

const DOC_TYPE_COLORS: Record<string, string> = {
  FIR: "blue",
  Contract: "violet",
  "Property Document": "amber",
  Petition: "green",
  Affidavit: "default",
};

const MOCK_SUMMARIES: Record<string, string> = {
  pdf: `## Document Analysis

### 📄 Document Overview
- **Type**: Legal Document (PDF)
- **Analyzed by**: Lexora AI
- **Date**: ${new Date().toLocaleDateString("en-IN")}

### 🔑 Key Facts Extracted
1. The document establishes legal rights and obligations between named parties
2. Key dates and timelines are identified for compliance tracking
3. Critical obligations and conditions are highlighted

### ⚖️ Legal Issues Identified
1. **Limitation Period** — Verify filing/action deadlines under applicable statute
2. **Jurisdiction** — Confirm appropriate forum for any disputes
3. **Signature & Attestation** — Check execution formalities

### 📌 Recommended Actions
- [ ] Extract all party names and addresses for case file
- [ ] Note all critical dates in case management system
- [ ] Identify and list all obligations on client
- [ ] Flag any ambiguous clauses for legal opinion
- [ ] Verify stamp duty and registration compliance

### 🚦 Risk Assessment
**Overall Risk**: Moderate — requires careful review before acting on this document.

> *This is an automated AI analysis. Always verify with the original document.*`,
};

function getMockSummary(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() || "pdf";
  
  if (fileName.toLowerCase().includes("fir")) {
    return `## FIR Analysis Report

### 📋 FIR Details
| Field | Information |
|-------|------------|
| Document | ${fileName} |
| Type | First Information Report |
| Analyzed | ${new Date().toLocaleDateString("en-IN")} |

### ⚖️ Sections Invoked (Preliminary)
Based on document analysis:
- **IPC Section 420** — Cheating and dishonest inducement
- **IPC Section 467** — Forgery of valuable security  
- **IPC Section 468** — Forgery for purpose of cheating
- **IPC Section 120B** — Criminal conspiracy

### 🔍 Key Facts Identified
1. **Complainant**: As named in FIR
2. **Accused**: As named in FIR  
3. **Date of Offence**: As mentioned in complaint
4. **Police Station**: Registering station
5. **IO Assigned**: Investigation Officer as per FIR

### 🚦 Immediate Legal Steps
- [ ] Apply for anticipatory bail if client not yet arrested
- [ ] File application for supply of documents under Section 207 CrPC
- [ ] Brief client — advise complete cooperation with investigation
- [ ] Identify alibi witnesses and secure documentary evidence
- [ ] Consider quashing petition if FIR is malafide (Section 482 CrPC)

### ⚠️ Critical Observations
The FIR prima facie discloses offences under the IPC. Immediate legal action is recommended to protect client's liberty and rights.

> *AI-generated preliminary analysis. Review the actual FIR for complete accuracy.*`;
  }

  if (fileName.toLowerCase().includes("contract") || fileName.toLowerCase().includes("agreement")) {
    return `## Contract Analysis Report

### 📄 Document Overview
| Field | Details |
|-------|---------|
| Document | ${fileName} |
| Type | Commercial Contract / Agreement |
| Analysis Date | ${new Date().toLocaleDateString("en-IN")} |

### 🔑 Key Contract Elements

**Parties**: As named in the agreement

**Core Obligations**:
- Party A's obligations: [Extracted from document]
- Party B's obligations: [Extracted from document]
- Performance timeline: As specified

**Financial Terms**:
- Contract value identified
- Payment schedule noted
- Penalty/interest provisions

### ⚠️ Risk Areas Identified
1. **Penalty Clause** — One-sided penalty provisions may need renegotiation
2. **Termination Rights** — Notice period and termination grounds to review
3. **Dispute Resolution** — Arbitration/Court jurisdiction specified
4. **Force Majeure** — Check if adequately covers modern events

### 📌 Recommended Actions
- [ ] Verify all financial figures match client's understanding
- [ ] Calendar all performance deadlines and notice periods
- [ ] Assess risk of penalty clauses for client
- [ ] Confirm arbitration seat and applicable rules
- [ ] Check limitation periods for contract claims

### ✅ Compliance Checklist
- [ ] Stamp duty paid as per applicable Stamp Act
- [ ] Registration done (if applicable — property/lease above threshold)
- [ ] Signatures of all parties and witnesses verified
- [ ] Date and place of execution confirmed

> *This contract analysis is AI-generated. Consult the original agreement for binding terms.*`;
  }

  return MOCK_SUMMARIES[ext] || MOCK_SUMMARIES["pdf"];
}

export default function DocumentsPage() {
  return (
    <AuthGuard>
      <DocumentsPageInner />
    </AuthGuard>
  );
}

function DocumentsPageInner() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<UploadedDoc[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const selectedDoc = documents.find((d) => d.id === selectedId);

  const fetchDocuments = async () => {
    try {
      const authUser = JSON.parse(localStorage.getItem("lexora_auth_user") || "{}");
      if (!authUser.email) return;
      const res = await fetch(`/api/documents/list?userId=${authUser.email}`);
      const data = await res.json();
      if (data.success) setDocuments(data.documents);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const processFile = async (file: File) => {
    const docId = `doc-${Date.now()}`;
    const newDoc: UploadedDoc = {
      id: docId,
      name: file.name,
      type: file.type || "Legal Document",
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      uploadedAt: "Uploading...",
      status: "analyzing",
      file,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedId(docId);

    const authUser = JSON.parse(localStorage.getItem("lexora_auth_user") || "{}");
    if (!authUser.email) return;

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", authUser.email);

      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
         fetchDocuments();
      }
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(processFile);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(processFile);
  };

  const removeDoc = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedId === id) setSelectedId(documents.find((d) => d.id !== id)?.id ?? null);
  };

  return (
    <AppShell
      title="Documents"
      subtitle="Upload, analyze, and manage your legal documents"
      actions={
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Upload className="h-4 w-4" />
          Upload
        </button>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="max-w-7xl grid lg:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-10rem)]">
        {/* Document list */}
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          {/* Upload drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "m-3 rounded-lg border-2 border-dashed cursor-pointer transition-all p-4 text-center",
              dragOver
                ? "border-blue-400 bg-blue-50"
                : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
            )}
          >
            <Upload className={cn("h-5 w-5 mx-auto mb-1.5", dragOver ? "text-blue-500" : "text-gray-400")} />
            <p className="text-xs font-medium text-gray-600">Drop files or click to upload</p>
            <p className="text-[11px] text-gray-400 mt-0.5">PDF, DOC, DOCX, TXT</p>
          </div>

          {/* Doc list */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {documents.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-center">
                <FolderOpen className="h-8 w-8 text-gray-300" />
                <p className="text-sm text-gray-400">No documents yet</p>
              </div>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedId(doc.id)}
                  className={cn(
                    "group w-full flex items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer",
                    selectedId === doc.id ? "bg-blue-50" : "hover:bg-gray-50"
                  )}
                >
                  <div className="h-8 w-8 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="h-4 w-4 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-xs font-semibold truncate", selectedId === doc.id ? "text-blue-700" : "text-gray-900")}>
                      {doc.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant={(DOC_TYPE_COLORS[doc.type] as "blue" | "default") || "default"} className="text-[10px]">
                        {doc.type}
                      </Badge>
                      <span className="text-[11px] text-gray-400">{doc.size}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {doc.status === "analyzing" ? (
                        <><Loader2 className="h-3 w-3 text-blue-500 animate-spin" /><span className="text-[11px] text-blue-500">Analyzing…</span></>
                      ) : doc.status === "analyzed" ? (
                        <><CheckCircle2 className="h-3 w-3 text-green-500" /><span className="text-[11px] text-green-600">Analysis ready</span></>
                      ) : (
                        <><Clock className="h-3 w-3 text-gray-400" /><span className="text-[11px] text-gray-400">{doc.uploadedAt}</span></>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeDoc(doc.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-500 shrink-0 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Document viewer / AI summary */}
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          {selectedDoc ? (
            <>
              {/* Header */}
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                    <FileText className="h-4.5 w-4.5 text-red-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{selectedDoc.name}</p>
                    <p className="text-xs text-gray-500">{selectedDoc.size} · {selectedDoc.uploadedAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => window.open(URL.createObjectURL(selectedDoc.file || new Blob()), "_blank")} className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                  <button onClick={() => {
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(selectedDoc.file || new Blob());
                      a.download = selectedDoc.name;
                      a.click();
                    }} className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-5">
                {selectedDoc.status === "analyzing" ? (
                  <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                    <div className="relative">
                      <div className="h-16 w-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                        <Sparkles className="h-7 w-7 text-blue-600" />
                      </div>
                      <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-blue-600 flex items-center justify-center">
                        <Loader2 className="h-3 w-3 text-white animate-spin" />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Analyzing document…</p>
                      <p className="text-xs text-gray-500 mt-1 max-w-xs">
                        AI is extracting key facts, legal issues, and generating a structured summary.
                      </p>
                    </div>
                    <div className="flex gap-2 mt-2">
                      {["Extracting text", "Identifying sections", "Building summary"].map((step, i) => (
                        <div key={step} className="flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1">
                          <Loader2 className="h-3 w-3 text-blue-500 animate-spin" style={{ animationDelay: `${i * 0.3}s` }} />
                          <span className="text-[11px] text-blue-600 font-medium">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : selectedDoc.status === "analyzed" && selectedDoc.summary ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-100 px-4 py-2.5">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                      <p className="text-xs font-medium text-green-700">AI analysis complete — review summary below</p>
                    </div>
                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="h-4 w-4 text-blue-600" />
                        <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider">AI Summary</p>
                      </div>
                      <LegalMarkdown content={selectedDoc.summary} />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                    <AlertCircle className="h-8 w-8 text-gray-300" />
                    <p className="text-sm text-gray-400">Document ready — click Analyze to generate AI summary</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
              <div className="h-16 w-16 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-center">
                <FolderOpen className="h-7 w-7 text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">No document selected</p>
                <p className="text-xs text-gray-400 mt-1 max-w-xs">
                  Select a document from the list or upload a new one to see the AI analysis.
                </p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Upload className="h-4 w-4" />
                Upload Document
              </button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
