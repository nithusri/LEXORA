"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Loader2, Scale } from "lucide-react";

// Wrap any page that requires authentication
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gray-50">
        <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center">
          <Scale className="h-5 w-5 text-white" />
        </div>
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        <p className="text-sm text-gray-500">Loading Lexora…</p>
      </div>
    );
  }

  if (!user) return null; // redirecting

  return <>{children}</>;
}
