"use client";

import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type AlertVariant = "error" | "success" | "info" | "warning";

interface AuthAlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<AlertVariant, { container: string; icon: typeof AlertCircle }> = {
  error: { container: "bg-red-50 border border-red-100 text-red-700", icon: AlertCircle },
  success: { container: "bg-green-50 border border-green-100 text-green-700", icon: CheckCircle2 },
  info: { container: "bg-blue-50 border border-blue-100 text-blue-700", icon: Info },
  warning: { container: "bg-amber-50 border border-amber-100 text-amber-700", icon: AlertTriangle },
};

export function AuthAlert({ variant = "error", children, className }: AuthAlertProps) {
  const { container, icon: Icon } = VARIANT_STYLES[variant];
  return (
    <div className={cn("flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium", container, className)}>
      <Icon className="h-3.5 w-3.5 shrink-0 mt-0.5" />
      <span className="leading-relaxed">{children}</span>
    </div>
  );
}
