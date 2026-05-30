"use client";

// ============================================================
// components/cases/LegalIntelligencePanel.tsx
// Right column — Legal Intelligence.
// Three cards: Applicable Laws · Similar Cases · Risk Flags
// ============================================================

import { useState } from "react";
import {
  BookMarked,
  Scale,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LegalIntelligence, ApplicableLaw, SimilarCase, RiskFlag } from "@/lib/case-types";

export function LegalIntelligencePanel({
  intelligence,
}: {
  intelligence: LegalIntelligence;
}) {
  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200 overflow-y-auto">
      {/* Panel header */}
      <div className="px-4 py-3 border-b border-gray-100 sticky top-0 bg-white z-10">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-green-600">
          Legal Intelligence
        </p>
      </div>

      <div className="flex-1 px-3 py-3 space-y-3">
        {/* Confidence score */}
        <ConfidenceCard score={intelligence.confidenceScore} />

        {/* Applicable Laws */}
        <IntelligenceSection
          title="Applicable Laws"
          icon={BookMarked}
          iconColor="text-blue-600"
          count={intelligence.applicableLaws.length}
          defaultOpen
        >
          <LawsList laws={intelligence.applicableLaws} />
        </IntelligenceSection>

        {/* Similar Cases */}
        <IntelligenceSection
          title="Similar Cases"
          icon={Scale}
          iconColor="text-violet-600"
          count={intelligence.similarCases.length}
          defaultOpen
        >
          <SimilarCasesList cases={intelligence.similarCases} />
        </IntelligenceSection>

        {/* Risk Flags */}
        <IntelligenceSection
          title="Risk Flags"
          icon={AlertTriangle}
          iconColor="text-amber-600"
          count={intelligence.riskFlags.length}
          defaultOpen
          urgent={intelligence.riskFlags.some((f) => f.severity === "high")}
        >
          <RiskFlagsList flags={intelligence.riskFlags} />
        </IntelligenceSection>
      </div>
    </div>
  );
}

// ── Confidence card ─────────────────────────────────────────

function ConfidenceCard({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-green-500" : score >= 60 ? "bg-amber-500" : "bg-red-500";
  const label =
    score >= 80 ? "Strong case" : score >= 60 ? "Moderate strength" : "Needs attention";
  const textColor =
    score >= 80 ? "text-green-700" : score >= 60 ? "text-amber-700" : "text-red-700";
  const bgColor =
    score >= 80 ? "bg-green-50" : score >= 60 ? "bg-amber-50" : "bg-red-50";

  return (
    <div className={cn("rounded-xl border p-3", bgColor, "border-opacity-50")}>
      <div className="flex items-center gap-2 mb-2">
        <ShieldCheck className={cn("h-3.5 w-3.5", textColor)} />
        <p className="text-[11px] font-semibold text-gray-700">Case Confidence</p>
        <span className={cn("ml-auto text-[11px] font-bold", textColor)}>{score}%</span>
      </div>
      <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className={cn("text-[10px] font-medium mt-1.5", textColor)}>{label}</p>
    </div>
  );
}

// ── Collapsible section wrapper ─────────────────────────────

function IntelligenceSection({
  title,
  icon: Icon,
  iconColor,
  count,
  children,
  defaultOpen = false,
  urgent = false,
}: {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  count: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
  urgent?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-gray-50 transition-colors"
      >
        <Icon className={cn("h-3.5 w-3.5 shrink-0", iconColor)} />
        <span className="flex-1 text-[12px] font-semibold text-gray-800 text-left">
          {title}
        </span>
        {urgent && (
          <span className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
        )}
        <span className="text-[10px] font-medium text-gray-400 shrink-0">{count}</span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-gray-400 shrink-0" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-gray-400 shrink-0" />
        )}
      </button>
      {open && <div className="border-t border-gray-100">{children}</div>}
    </div>
  );
}

// ── Applicable laws list ────────────────────────────────────

function LawsList({ laws }: { laws: ApplicableLaw[] }) {
  const primary = laws.filter((l) => l.relevance === "primary");
  const secondary = laws.filter((l) => l.relevance === "secondary");

  return (
    <div className="px-3 py-2 space-y-1.5">
      {primary.length > 0 && (
        <>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
            Primary
          </p>
          {primary.map((law) => <LawRow key={law.id} law={law} primary />)}
        </>
      )}
      {secondary.length > 0 && (
        <>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mt-2 mb-1">
            Secondary
          </p>
          {secondary.map((law) => <LawRow key={law.id} law={law} primary={false} />)}
        </>
      )}
    </div>
  );
}

function LawRow({ law, primary }: { law: ApplicableLaw; primary: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg px-2.5 py-2 cursor-pointer hover:bg-blue-50 transition-colors group",
        primary ? "bg-blue-50/60" : "bg-gray-50"
      )}
    >
      <div className="flex items-start gap-2">
        <span
          className={cn(
            "text-[10px] font-bold shrink-0 mt-0.5 rounded px-1 py-0.5",
            primary ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
          )}
        >
          {law.section}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-medium text-gray-800">{law.act}</p>
          <p className="text-[10px] text-gray-500 leading-relaxed mt-0.5 line-clamp-2">
            {law.description}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Similar cases list ──────────────────────────────────────

function SimilarCasesList({ cases }: { cases: SimilarCase[] }) {
  if (cases.length === 0) {
    return (
      <p className="px-3 py-3 text-[11px] text-gray-400 text-center">
        No similar cases found
      </p>
    );
  }

  return (
    <div className="px-3 py-2 space-y-2">
      {cases.map((c) => (
        <div
          key={c.id}
          className="rounded-lg border border-gray-100 bg-gray-50 p-2.5 hover:border-violet-200 hover:bg-violet-50/30 transition-colors cursor-pointer group"
        >
          <div className="flex items-start gap-2 mb-1.5">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-violet-700 group-hover:underline">
                {c.title}
              </p>
              <p className="text-[10px] text-gray-500">
                {c.court} · {c.year}
                {c.citation && ` · ${c.citation}`}
              </p>
            </div>
            <RelevancePill score={c.relevanceScore} />
          </div>
          <p className="text-[10px] text-gray-600 leading-relaxed line-clamp-2">
            {c.summary}
          </p>
          <div className="flex items-center justify-between mt-1.5">
            <span
              className={cn(
                "text-[10px] font-medium rounded-full px-2 py-0.5",
                c.outcome.toLowerCase().includes("grant") || c.outcome.toLowerCase().includes("allow")
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              )}
            >
              {c.outcome}
            </span>
            <button className="flex items-center gap-1 text-[10px] text-violet-500 hover:text-violet-700 transition-colors">
              View <ExternalLink className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function RelevancePill({ score }: { score: number }) {
  const color =
    score >= 90 ? "bg-green-100 text-green-700" : score >= 70 ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600";

  return (
    <span className={cn("text-[9px] font-bold rounded-full px-1.5 py-0.5 shrink-0", color)}>
      {score}% match
    </span>
  );
}

// ── Risk flags list ─────────────────────────────────────────

function RiskFlagsList({ flags }: { flags: RiskFlag[] }) {
  if (flags.length === 0) {
    return (
      <p className="px-3 py-3 text-[11px] text-gray-400 text-center">
        No risk flags identified
      </p>
    );
  }

  const ORDER: RiskFlag["severity"][] = ["high", "medium", "low"];
  const sorted = [...flags].sort(
    (a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity)
  );

  return (
    <div className="px-3 py-2 space-y-2">
      {sorted.map((flag) => (
        <RiskFlagCard key={flag.id} flag={flag} />
      ))}
    </div>
  );
}

function RiskFlagCard({ flag }: { flag: RiskFlag }) {
  const [expanded, setExpanded] = useState(flag.severity === "high");

  const styles = {
    high: {
      border: "border-red-200",
      bg: "bg-red-50",
      icon: "text-red-500",
      title: "text-red-800",
      badge: "bg-red-100 text-red-700",
    },
    medium: {
      border: "border-amber-200",
      bg: "bg-amber-50",
      icon: "text-amber-500",
      title: "text-amber-800",
      badge: "bg-amber-100 text-amber-700",
    },
    low: {
      border: "border-blue-100",
      bg: "bg-blue-50/50",
      icon: "text-blue-400",
      title: "text-blue-800",
      badge: "bg-blue-100 text-blue-700",
    },
  };

  const s = styles[flag.severity];

  return (
    <div className={cn("rounded-lg border p-2.5", s.border, s.bg)}>
      <button
        className="w-full flex items-start gap-2 text-left"
        onClick={() => setExpanded((e) => !e)}
      >
        <AlertTriangle className={cn("h-3.5 w-3.5 shrink-0 mt-0.5", s.icon)} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className={cn("text-[11px] font-semibold", s.title)}>{flag.title}</p>
            <span className={cn("text-[9px] font-bold uppercase rounded-full px-1.5 py-0.5", s.badge)}>
              {flag.severity}
            </span>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
        ) : (
          <ChevronDown className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
        )}
      </button>

      {expanded && (
        <div className="mt-2 ml-5 space-y-1.5">
          <p className="text-[11px] text-gray-700 leading-relaxed">{flag.description}</p>
          {flag.recommendation && (
            <div className="rounded-md bg-white/70 border border-white px-2 py-1.5">
              <p className="text-[10px] font-semibold text-gray-500 mb-0.5">Recommendation</p>
              <p className="text-[10px] text-gray-600 leading-relaxed">{flag.recommendation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
