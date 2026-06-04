"use client";

import { cn } from "@/lib/utils";

interface PasswordStrengthBarProps {
  password: string;
}

export function PasswordStrengthBar({ password }: PasswordStrengthBarProps) {
  const rules = [
    { regex: /.{8,}/, label: "8+ characters" },
    { regex: /[A-Z]/, label: "Uppercase letter" },
    { regex: /[0-9]/, label: "Number" },
    { regex: /[^A-Za-z0-9]/, label: "Special character" },
  ];
  const score = rules.filter((r) => r.regex.test(password)).length;

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][score];
  const strengthColor = ["", "text-red-500", "text-amber-600", "text-blue-600", "text-green-600"][score];
  const barColors = ["", "bg-red-400", "bg-amber-400", "bg-blue-500", "bg-green-500"];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all duration-300",
              i <= score ? barColors[score] : "bg-gray-200"
            )}
          />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <p className={cn("text-[10px] font-semibold", strengthColor)}>{strengthLabel}</p>
        <div className="flex gap-2">
          {rules.map((rule) => (
            <span
              key={rule.label}
              className={cn(
                "text-[9px] font-medium px-1.5 py-0.5 rounded",
                rule.regex.test(password) ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"
              )}
            >
              {rule.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
