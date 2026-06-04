"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/layout/app-shell";
import { getAllCasesForUser } from "@/lib/mock-case-data";
import { Badge } from "@/components/ui/index";
import {
  Scale, Briefcase, FileText, PenLine, FileSearch,
  ChevronRight, Plus, Sparkles, Gavel, Clock
} from "lucide-react";
import type { CaseDetail } from "@/lib/case-types";

const QUICK_ACTIONS = [
  { href: "/drafts?type=bail", icon: Scale, title: "Draft Bail Application", description: "AI-powered bail application", color: "bg-blue-50 text-blue-600 border-blue-100" },
  { href: "/drafts?type=notice", icon: FileText, title: "Draft Legal Notice", description: "Create a notice in minutes", color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
  { href: "/drafts?type=petition", icon: PenLine, title: "Draft Petition", description: "Petitions with AI assistance", color: "bg-orange-50 text-orange-600 border-orange-100" },
  { href: "/chat", icon: FileSearch, title: "Summarize Case", description: "Get instant case summary", color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
];

const STATUS_VARIANT: Record<string, "blue" | "green" | "amber" | "red" | "default"> = {
  "Active": "blue",
  "In Progress": "blue",
  "Hearing Scheduled": "green",
  "Drafting": "amber",
  "Closed": "default",
  "Awaiting Documents": "red",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseDetail[]>([]);

  useEffect(() => {
    if (user) {
      setCases(getAllCasesForUser(user.id));
    }
  }, [user]);

  if (!user) return <AuthGuard><div /></AuthGuard>;

  return (
    <AuthGuard>
      <AppShell noPadding>
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute -right-4 -bottom-8 h-24 w-24 rounded-full bg-white/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-blue-200" />
                <span className="text-xs font-semibold text-blue-200 uppercase tracking-widest">AI Legal Copilot</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mb-2">
                Welcome, {user.name.split(" ")[0]}! 👋
              </h1>
              <p className="text-blue-100 text-sm sm:text-base max-w-md">
                Your workspace is ready. {cases.length > 0 ? "You have active cases to manage." : "Add your first case to get started, or use the quick actions below to draft a document."}
              </p>
            </div>
          </div>

          {/* Active Cases Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-900 tracking-wide uppercase">Active Cases</h2>
              <Link href="/cases/new" className="text-[13px] font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" /> New Case
              </Link>
            </div>

            {cases.length === 0 ? (
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center bg-gray-50/50 hover:border-blue-300 hover:bg-blue-50/20 transition-all cursor-pointer group">
                <div className="h-14 w-14 rounded-2xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Briefcase className="h-7 w-7 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
                <h3 className="text-base font-bold text-gray-700 mb-2">No active cases yet</h3>
                <p className="text-sm text-gray-500 mb-5 max-w-xs mx-auto">Add your first case to begin tracking, drafting, and researching with AI.</p>
                <Link href="/cases/new" className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                  <Plus className="h-4 w-4" /> Add First Case
                </Link>
              </div>
            ) : (
              <div className="grid gap-3">
                {cases.map((c) => (
                  <Link key={c.id} href={`/cases/${c.id}`} className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 hover:shadow-md hover:border-blue-200 transition-all group">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                      <Scale className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-base font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{c.title}</p>
                        <Badge variant={STATUS_VARIANT[c.status] ?? "default"}>{c.status}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="flex items-center gap-1 text-sm text-gray-500"><Gavel className="h-3.5 w-3.5 text-gray-400" />{c.court}</span>
                        <span className="text-gray-300">·</span>
                        <span className="text-sm text-gray-500">{c.type}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        <p className="text-xs font-medium text-gray-500">{c.lastActivity}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-blue-500 shrink-0 mt-3.5 transition-all" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Quick Actions */}
          <section>
            <h2 className="text-sm font-bold text-gray-900 tracking-wide uppercase mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {QUICK_ACTIONS.map((action, idx) => (
                <Link key={idx} href={action.href}
                  className="group flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all"
                >
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center mb-3 border ${action.color} group-hover:scale-110 transition-transform duration-200`}>
                    <action.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[13px] font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{action.title}</h3>
                  <p className="text-[11px] text-gray-500 leading-snug">{action.description}</p>
                </Link>
              ))}
            </div>
          </section>

        </div>
      </AppShell>
    </AuthGuard>
  );
}
