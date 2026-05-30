"use client";

import Link from "next/link";
import {
  MessageSquare,
  FileText,
  FolderOpen,
  Plus,
  Clock,
  ArrowRight,
  Scale,
  TrendingUp,
  Zap,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/index";
import { MOCK_CASES, MOCK_DRAFTS } from "@/lib/mock-data";

const QUICK_ACTIONS = [
  {
    href: "/chat",
    icon: MessageSquare,
    label: "AI Legal Chat",
    description: "Ask any legal question",
    color: "bg-blue-50 text-blue-600",
    accent: "hover:border-blue-300",
  },
  {
    href: "/drafts",
    icon: FileText,
    label: "Generate Draft",
    description: "Bail, notices, petitions",
    color: "bg-violet-50 text-violet-600",
    accent: "hover:border-violet-300",
  },
  {
    href: "/documents",
    icon: FolderOpen,
    label: "Upload Document",
    description: "Analyze FIRs & contracts",
    color: "bg-emerald-50 text-emerald-600",
    accent: "hover:border-emerald-300",
  },
  {
    href: "/drafts?type=bail",
    icon: Scale,
    label: "Bail Application",
    description: "Instant draft with AI",
    color: "bg-amber-50 text-amber-600",
    accent: "hover:border-amber-300",
  },
];

const STATUS_COLORS: Record<string, string> = {
  blue: "blue",
  green: "green",
  amber: "amber",
  red: "red",
};

const STATS = [
  { label: "Active Cases", value: "4", icon: Scale, change: "+2 this month", up: true },
  { label: "Drafts Generated", value: "12", icon: FileText, change: "+5 this week", up: true },
  { label: "Documents Analyzed", value: "8", icon: FolderOpen, change: "3 pending review", up: false },
  { label: "AI Queries", value: "47", icon: Zap, change: "+18 this week", up: true },
];

export default function DashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="Good morning — here's your legal workspace"
      actions={
        <Link
          href="/chat"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </Link>
      }
    >
      <div className="space-y-6 max-w-6xl">
        {/* Welcome banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-6 text-white shadow-lg">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/5" />
          <div className="absolute -right-4 bottom-0 h-24 w-24 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-blue-200 text-sm font-medium mb-1">Welcome back</p>
            <h2 className="text-2xl font-bold mb-2">Your AI Legal Copilot is ready</h2>
            <p className="text-blue-100 text-sm max-w-md mb-4">
              Draft bail applications, analyze FIRs, generate legal notices — all in seconds with AI assistance.
            </p>
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              Start Legal Chat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(({ label, value, icon: Icon, change, up }) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div className="h-9 w-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-gray-500" />
                </div>
                <div className={`flex items-center gap-1 text-[11px] font-medium ${up ? "text-emerald-600" : "text-gray-400"}`}>
                  {up && <TrendingUp className="h-3 w-3" />}
                  {change}
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {QUICK_ACTIONS.map(({ href, icon: Icon, label, description, color, accent }) => (
              <Link
                key={href}
                href={href}
                className={`group flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md ${accent}`}
              >
                <div className={`h-10 w-10 rounded-lg ${color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{description}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all mt-auto ml-auto" />
              </Link>
            ))}
          </div>
        </div>

        {/* Cases + Drafts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Cases */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Recent Cases</h2>
              <Link href="/cases" className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {MOCK_CASES.slice(0, 3).map((c) => (
                <Link
                  key={c.id}
                  href={`/cases/${c.id}`}
                  className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors group"
                >
                  <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Scale className="h-3.5 w-3.5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-700">{c.title}</p>
                    <p className="text-xs text-gray-500 truncate">{c.type} · {c.court}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <p className="text-[11px] text-gray-400">{c.lastActivity}</p>
                    </div>
                  </div>
                  <Badge variant={STATUS_COLORS[c.statusColor] as "blue" | "green" | "amber" | "red"}>
                    {c.status}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Drafts */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Recent Drafts</h2>
              <Link href="/drafts" className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {MOCK_DRAFTS.map((d) => (
                <Link
                  key={d.id}
                  href="/drafts"
                  className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors group"
                >
                  <div className="h-8 w-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="h-3.5 w-3.5 text-violet-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-700">{d.title}</p>
                    <p className="text-xs text-gray-500 truncate">{d.type} · {d.court}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <p className="text-[11px] text-gray-400">Updated {d.updatedAt}</p>
                    </div>
                  </div>
                  <Badge variant={d.status === "Ready for Review" ? "green" : "default"}>
                    {d.status}
                  </Badge>
                </Link>
              ))}
              {/* Prompt to create */}
              <Link
                href="/drafts"
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors group"
              >
                <div className="h-8 w-8 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center shrink-0">
                  <Plus className="h-3.5 w-3.5 text-gray-400" />
                </div>
                <p className="text-sm text-gray-400 group-hover:text-blue-600">Generate new draft with AI…</p>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
