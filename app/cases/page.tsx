"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/lib/auth-context";
import { getAllCasesForUser } from "@/lib/mock-case-data";
import { Badge } from "@/components/ui/index";
import {
  Scale, Briefcase, Plus, Filter, Search, ChevronRight, Gavel, FileText, CalendarDays, Archive, SearchX
} from "lucide-react";
import type { CaseDetail } from "@/lib/case-types";
import { cn } from "@/lib/utils";

const STATUS_VARIANT: Record<string, "blue" | "green" | "amber" | "red" | "default"> = {
  "Active": "blue",
  "In Progress": "blue",
  "Hearing Scheduled": "green",
  "Drafting": "amber",
  "Closed": "default",
  "Awaiting Documents": "red",
};

export default function CasesPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseDetail[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (user) setCases(getAllCasesForUser(user.id));
  }, [user]);

  const filteredCases = cases.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          (c.partyDetails ?? c.client ?? "").toLowerCase().includes(search.toLowerCase()) ||
                          c.id.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" ? true : c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const activeCount = cases.filter(c => c.status !== "Closed").length;
  const closedCount = cases.filter(c => c.status === "Closed").length;

  if (!user) return <AuthGuard><div /></AuthGuard>;

  return (
    <AuthGuard>
      <AppShell>
        <div className="max-w-6xl mx-auto py-8">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-black text-gray-900 mb-2 flex items-center gap-3">
                My Cases
                <span className="bg-blue-100 text-blue-700 text-sm py-1 px-2.5 rounded-full font-bold">{cases.length}</span>
              </h1>
              <p className="text-gray-500 text-sm">Manage your active litigation and consulting matters.</p>
            </div>
            <div className="flex gap-3">
              <Link href="/cases/new" className="inline-flex items-center gap-2 bg-blue-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                <Plus className="h-4 w-4" /> New Case
              </Link>
            </div>
          </div>

          {cases.length === 0 ? (
            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-16 text-center bg-white shadow-sm mt-8">
              <div className="h-16 w-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-5 border border-blue-100">
                <Briefcase className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No cases in your workspace</h3>
              <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">Create a new case to organize your documents, facts, and legal drafts in one secure place.</p>
              <Link href="/cases/new" className="inline-flex items-center gap-2 bg-blue-600 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                <Plus className="h-5 w-5" /> Create New Case
              </Link>
            </div>
          ) : (
            <>
              {/* Stats & Filters */}
              <div className="flex flex-col lg:flex-row gap-6 mb-8">
                {/* Stats */}
                <div className="flex gap-4">
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 min-w-[140px] shadow-sm flex-1 lg:flex-none">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 mb-1">
                      <Scale className="h-4 w-4 text-blue-500" /> Active
                    </div>
                    <p className="text-2xl font-black text-gray-900">{activeCount}</p>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 min-w-[140px] shadow-sm flex-1 lg:flex-none">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 mb-1">
                      <Archive className="h-4 w-4 text-gray-400" /> Closed
                    </div>
                    <p className="text-2xl font-black text-gray-900">{closedCount}</p>
                  </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="flex-1 flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search cases by title, party name, or ID..." className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all shadow-sm" />
                  </div>
                  <div className="relative min-w-[160px]">
                    <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none appearance-none transition-all shadow-sm bg-white font-semibold">
                      <option value="All">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Hearing Scheduled">Hearing Scheduled</option>
                      <option value="Drafting">Drafting</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Case List */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {filteredCases.length === 0 ? (
                  <div className="p-12 text-center text-gray-500">
                    <SearchX className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                    <p className="font-semibold text-gray-600">No cases match your filters.</p>
                    <button onClick={() => { setSearch(""); setFilter("All"); }} className="text-sm text-blue-600 mt-2 hover:underline">Clear filters</button>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredCases.map((c) => (
                      <Link key={c.id} href={`/cases/${c.id}`} className={cn("flex flex-col sm:flex-row sm:items-center gap-4 p-5 hover:bg-blue-50/50 transition-colors group", c.status === "Closed" && "opacity-75")}>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                            <span className="text-[10px] font-bold tracking-widest text-gray-400 font-mono">#{c.id.split("-")[0]}</span>
                            <Badge variant={STATUS_VARIANT[c.status] ?? "default"}>{c.status}</Badge>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors truncate">{c.title}</h3>
                          <div className="flex items-center gap-4 mt-2 flex-wrap">
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                              <Gavel className="h-3.5 w-3.5 text-gray-400" /> {c.court}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                              <FileText className="h-3.5 w-3.5 text-gray-400" /> {c.type}
                            </div>
                          </div>
                        </div>
                        
                        <div className="sm:text-right shrink-0">
                          <div className="flex items-center sm:justify-end gap-1.5 text-xs font-semibold text-gray-600 mb-1">
                            <CalendarDays className="h-3.5 w-3.5 text-gray-400" /> Updated:
                          </div>
                          <p className="text-xs text-gray-500 mb-2">{c.lastActivity}</p>
                          <span className="inline-flex items-center text-[11px] font-bold text-blue-600 group-hover:translate-x-1 transition-transform">
                            View details <ChevronRight className="h-3 w-3 ml-0.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </AppShell>
    </AuthGuard>
  );
}
