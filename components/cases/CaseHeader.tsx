"use client";

// ============================================================
// components/cases/CaseHeader.tsx
// Top status bar for the Case Detail page.
// Shows case title, status badge, key metadata, and actions.
// ============================================================

import Link from "next/link";
import {
  ArrowLeft,
  Scale,
  Calendar,
  Gavel,
  MoreHorizontal,
  ExternalLink,
  FileText,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/index";
import { cn } from "@/lib/utils";
import type { CaseDetail } from "@/lib/case-types";

const STATUS_VARIANT: Record<string, "blue" | "green" | "amber" | "red" | "default"> = {
  "Active": "blue",
  "In Progress": "blue",
  "Hearing Scheduled": "green",
  "Drafting": "amber",
  "Closed": "default",
  "Awaiting Documents": "red",
};

export function CaseHeader({ caseDetail }: { caseDetail: CaseDetail }) {
  const badgeVariant = STATUS_VARIANT[caseDetail.status] ?? "default";

  return (
    <div className="border-b border-gray-200 bg-white px-4 lg:px-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 py-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft className="h-3 w-3" />
          Dashboard
        </Link>
        <span className="text-xs text-gray-300">/</span>
        <span className="text-xs text-gray-500 truncate max-w-[200px]">{caseDetail.title}</span>
      </div>

      {/* Main header row */}
      <div className="flex items-start gap-3 pb-3">
        {/* Case icon */}
        <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
          <Scale className="h-4 w-4 text-blue-600" />
        </div>

        {/* Title + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[15px] font-semibold text-gray-900 truncate">
              {caseDetail.title}
            </h1>
            <Badge variant={badgeVariant}>
              <span
                className={cn(
                  "mr-1 inline-block h-1.5 w-1.5 rounded-full",
                  badgeVariant === "blue" && "bg-blue-500",
                  badgeVariant === "green" && "bg-green-500",
                  badgeVariant === "amber" && "bg-amber-500",
                  badgeVariant === "red" && "bg-red-500",
                  badgeVariant === "default" && "bg-gray-400"
                )}
              />
              {caseDetail.status}
            </Badge>
          </div>

          {/* Meta chips */}
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Gavel className="h-3 w-3 text-gray-400" />
              {caseDetail.court}
            </span>
            <span className="text-gray-300">·</span>
            <span className="text-xs text-gray-500">{caseDetail.type}</span>
            {caseDetail.firNumber && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-xs text-gray-500">FIR {caseDetail.firNumber}</span>
              </>
            )}
            {caseDetail.nextHearing && (
              <>
                <span className="text-gray-300">·</span>
                <span className="flex items-center gap-1 text-xs text-amber-600 font-medium">
                  <Calendar className="h-3 w-3" />
                  Next: {caseDetail.nextHearing}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/drafts?case=${caseDetail.id}&client=${encodeURIComponent(caseDetail.client)}`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            New Draft
          </Link>
          <Link
            href={`/chat?case=${caseDetail.id}`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Ask AI
          </Link>
          <button
            className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
            aria-label="More options"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
