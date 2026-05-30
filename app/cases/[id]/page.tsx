// ============================================================
// app/cases/[id]/page.tsx
// Server component entry point — fetches case data, renders
// client CaseDetailView.
// ============================================================

import { notFound } from "next/navigation";
import { getCaseDetail } from "@/lib/mock-case-data";
import { CaseDetailView } from "@/components/cases/CaseDetailView";

export default function CaseDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const caseDetail = getCaseDetail(params.id);

  if (!caseDetail) {
    notFound();
  }

  return <CaseDetailView caseDetail={caseDetail} />;
}

export function generateStaticParams() {
  // Enables static generation for known case IDs.
  // Backend swap: replace with fetch('/api/cases').then(r => r.json())
  return [
    { id: "rajesh-v-state" },
    { id: "abc-vs-xyz" },
    { id: "mehta-property" },
    { id: "sharma-divorce" },
  ];
}
