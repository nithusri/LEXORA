"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/lib/auth-context";
import { saveCaseForUser } from "@/lib/mock-case-data";
import { Scale, ArrowLeft, Briefcase, ChevronRight, CheckCircle2, User, Info, FileText, Gavel, FileDigit, Calendar } from "lucide-react";
import type { CaseDetail } from "@/lib/case-types";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function NewCasePage() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [form, setForm] = useState({
    title: "",
    partyDetails: "",
    court: "",
    caseNumber: "",
    year: new Date().getFullYear().toString(),
    type: "Civil",
    summary: "",
  });

  const updateForm = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [k]: e.target.value }));
  };

  const handleCreateCase = async () => {
    if (!user) return;
    setLoading(true);
    
    // Simulate network delay for effect
    await new Promise(r => setTimeout(r, 800));
    
    const newCase: CaseDetail = {
      id: `case-${Math.floor(Math.random() * 10000)}`,
      title: form.title || "Untitled Case",
      partyDetails: form.partyDetails || user.name,
      court: form.court || "To be assigned",
      type: form.type,
      status: "Active",
      statusColor: "blue",
      nextHearing: "To be scheduled",
      client: form.partyDetails || user.name,
      openedOn: new Date().toISOString().split("T")[0],
      lastActivity: "Just now",
      summary: form.summary || "No summary provided.",
      memory: {
        facts: form.summary
          ? [{
              id: "fact-initial-summary",
              content: form.summary,
              source: "Manual",
              addedAt: new Date().toISOString().split("T")[0],
            }]
          : [],
        documents: [],
        timeline: [{
          id: "timeline-created",
          date: new Date().toISOString().split("T")[0],
          title: "Case registered in Lexora",
          description: "The matter was added to the case workspace.",
          type: "note",
        }],
        hearingNotes: [],
        opponentArguments: [],
      },
      intelligence: {
        applicableLaws: [],
        similarCases: [],
        riskFlags: [],
        confidenceScore: 0,
      },
      team: [user.name]
    };
    
    saveCaseForUser(newCase, user.id);
    
    setStep(3); // Success step
    setTimeout(() => {
      router.push(`/cases/${newCase.id}`);
    }, 2000);
  };

  if (!user) return <AuthGuard><div/></AuthGuard>;

  return (
    <AuthGuard>
      <AppShell>
        <div className="max-w-3xl mx-auto py-8">
          <Link href="/cases" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors font-medium">
            <ArrowLeft className="h-4 w-4" /> Back to Cases
          </Link>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="border-b border-gray-100 bg-gray-50/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-blue-600" /> Create New Case
                </h1>
                <p className="text-sm text-gray-500 mt-1">Add a new matter to your Lexora workspace</p>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className={cn("flex items-center justify-center h-6 w-6 rounded-full border", step >= 1 ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-500")}>1</span>
                <div className={cn("h-0.5 w-6", step >= 2 ? "bg-blue-600" : "bg-gray-200")} />
                <span className={cn("flex items-center justify-center h-6 w-6 rounded-full border", step >= 2 ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-500")}>2</span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Info className="h-4 w-4 text-blue-500" /> General Information
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Case Title <span className="text-red-500">*</span></label>
                        <input value={form.title} onChange={updateForm("title")} placeholder="e.g. Sharma vs State" className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors" />
                      </div>
                      
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">Primary Parties</label>
                          <div className="relative">
                            <User className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                            <input value={form.partyDetails} onChange={updateForm("partyDetails")} placeholder="Plaintiff / Defendant" className="w-full rounded-xl border-2 border-gray-200 pl-10 pr-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">Case Type</label>
                          <div className="relative">
                            <Scale className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                            <select value={form.type} onChange={updateForm("type")} className="w-full rounded-xl border-2 border-gray-200 pl-10 pr-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors appearance-none bg-white">
                              {["Civil", "Criminal", "Corporate", "Family", "Property", "Tax", "Constitutional"].map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      onClick={() => { if (form.title) setStep(2); }} 
                      disabled={!form.title}
                      className="flex items-center gap-2 bg-blue-600 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      Next Step <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Gavel className="h-4 w-4 text-blue-500" /> Court & Details
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Court Name / Forum</label>
                        <input value={form.court} onChange={updateForm("court")} placeholder="e.g. Supreme Court of India, Bombay High Court" className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors" />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">Filing / Case Number</label>
                          <div className="relative">
                            <FileDigit className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                            <input value={form.caseNumber} onChange={updateForm("caseNumber")} placeholder="e.g. SLP/1234" className="w-full rounded-xl border-2 border-gray-200 pl-10 pr-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">Year</label>
                          <div className="relative">
                            <Calendar className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                            <input value={form.year} onChange={updateForm("year")} type="number" placeholder="YYYY" className="w-full rounded-xl border-2 border-gray-200 pl-10 pr-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Brief Summary</label>
                        <div className="relative">
                          <FileText className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                          <textarea value={form.summary} onChange={updateForm("summary")} placeholder="Briefly describe what this matter is about..." rows={4} className="w-full rounded-xl border-2 border-gray-200 pl-10 pr-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors resize-none" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-between">
                    <button onClick={() => setStep(1)} className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
                      Back
                    </button>
                    <button onClick={handleCreateCase} disabled={loading} className="flex items-center gap-2 bg-blue-600 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70">
                      {loading ? "Creating..." : "Create Case"}
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="py-12 flex flex-col items-center justify-center text-center animate-fade-in">
                  <div className="h-16 w-16 rounded-full bg-green-100 border-4 border-green-50 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Case Created Successfully</h2>
                  <p className="text-sm text-gray-500">Redirecting to your new case dashboard...</p>
                </div>
              )}

            </div>
          </div>
        </div>
      </AppShell>
    </AuthGuard>
  );
}
