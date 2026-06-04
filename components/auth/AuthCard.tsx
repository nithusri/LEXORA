import Link from "next/link";
import { Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
  className?: string;
  showLogo?: boolean;
  showBackLink?: boolean;
}

export function AuthCard({ children, className, showLogo = true, showBackLink = true }: AuthCardProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-white p-4">
      <div className="w-full max-w-sm">
        {showLogo && (
          <div className="flex flex-col items-center mb-8">
            <Link href="/" className="flex items-center gap-2 mb-2">
              <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
                <Scale className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900">Lexora</span>
            </Link>
            <p className="text-[10px] font-bold tracking-[0.2em] text-blue-500 uppercase">Legal Copilot</p>
          </div>
        )}

        <div className={cn("bg-white rounded-3xl shadow-xl border border-gray-100 p-8", className)}>
          {children}
        </div>

        {showBackLink && (
          <p className="text-center text-xs text-gray-400 mt-6">
            <Link href="/" className="hover:text-gray-600">← Back to home</Link>
          </p>
        )}
      </div>
    </div>
  );
}
