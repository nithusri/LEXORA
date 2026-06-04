"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface OTPInputGroupProps {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  length?: number;
}

export function OTPInputGroup({ value, onChange, disabled, length = 6 }: OTPInputGroupProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handle = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const arr = value.padEnd(length, " ").split("");
    arr[i] = v || " ";
    onChange(arr.join("").trimEnd());
    if (v && i < length - 1) inputs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    onChange(pasted);
    inputs.current[Math.min(pasted.length, length - 1)]?.focus();
    e.preventDefault();
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handle(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          disabled={disabled}
          aria-label={`OTP digit ${i + 1}`}
          className={cn(
            "h-12 w-10 sm:w-11 rounded-xl border-2 text-center text-lg font-bold transition-all focus:outline-none",
            disabled && "opacity-50 cursor-not-allowed",
            value[i]
              ? "border-blue-500 bg-blue-50 text-blue-700 scale-105"
              : "border-gray-200 bg-white text-gray-900 focus:border-blue-400 focus:scale-105"
          )}
        />
      ))}
    </div>
  );
}
