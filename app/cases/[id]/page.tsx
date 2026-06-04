"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { useAuth } from "@/lib/auth-context";
import { getCaseDetailForUser } from "@/lib/mock-case-data";
import { CaseDetailView } from "@/components/cases/CaseDetailView";
import type { CaseDetail } from "@/lib/case-types";

// Next.js 16: params is a Promise — must be unwrapped using React.use()
export default function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const data = getCaseDetailForUser(id, user.id);
      if (data) {
        setCaseDetail(data);
      } else {
        // Redirect to cases list if not found or unauthorized
        router.push("/cases");
      }
      setLoading(false);
    }
  }, [id, user, router]);

  if (!user || loading) return <AuthGuard><div className="min-h-screen flex items-center justify-center">Loading case...</div></AuthGuard>;
  
  if (!caseDetail) return null;

  return (
    <AuthGuard>
      <CaseDetailView caseDetail={caseDetail} />
    </AuthGuard>
  );
}
