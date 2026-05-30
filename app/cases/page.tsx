"use client";

// ============================================================
// app/cases/page.tsx
// Cases list page — links to /cases/[id]
// ============================================================

import Link from "next/link";
import {
  Scale,
  Plus,
  ChevronRight,
  Clock,
  Gavel,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/index";
import { getAllCases } from "@/lib/mock-case-data";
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
  const cases = getAllCases();

  return (
    <AppShell
      title="Cases"
      subtitle={`${cases.length} active cases`}
      actions={
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm">
          <Plus className="h-4 w-4" />
          New Case
        </button>
      }
    >
      <div className="max-w-3xl space-y-2">
        {cases.map((c) => {
          const variant = STATUS_VARIANT[c.status] ?? "default";
          return (
            <Link
              key={c.id}
              href={`/cases/${c.id}`}
              className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 hover:shadow-md hover:border-blue-200 transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                <Scale className="h-5 w-5 text-blue-600" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                    {c.title}
                  </p>
                  <Badge variant={variant}>{c.status}</Badge>
                </div>

                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Gavel className="h-3 w-3 text-gray-400" />
                    {c.court}
                  </span>
                  <span className="text-gray-300">·</span>
                  <span className="text-xs text-gray-500">{c.type}</span>
                </div>

                <div className="flex items-center gap-1 mt-1.5">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <p className="text-xs text-gray-400">{c.lastActivity}</p>
                </div>
              </div>

              <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-blue-500 shrink-0 mt-3 group-hover:translate-x-0.5 transition-all" />
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
