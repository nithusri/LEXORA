"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Scale, Mail, Smartphone, ShieldCheck, ArrowLeft, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as AuthUser } from "@/lib/auth-context";
import Link from "next/link";

// ── Types ─────────────────────────────────────────────────────
type Method = "email" | "phone";
type Step = "choose" | "enter" | "otp" | "success";

// ── OTP Input ─────────────────────────────────────────────────
function OTPInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const handle = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const arr = value.padEnd(6, " ").split("");
    arr[i] = v || " ";
    onChange(arr.join("").trimEnd());
    if (v && i < 5) inputs.current[i + 1]?.focus();
  };
  const handleKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[i] && i > 0) inputs.current[i - 1]?.focus();
  };
  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(pasted);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
    e.preventDefault();
  };

  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <input key={i} ref={(el) => { inputs.current[i] = el; }} type="text" inputMode="numeric" maxLength={1} value={value[i] || ""} onChange={(e) => handle(i, e.target.value)} onKeyDown={(e) => handleKey(i, e)} onPaste={handlePaste} disabled={disabled}
          className={cn("h-12 w-11 rounded-xl border-2 text-center text-lg font-bold transition-all focus:outline-none", value[i] ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 bg-white text-gray-900 focus:border-blue-400")} />
      ))}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────
export default function WelcomePage() {
  const router = useRouter();
  const { getUserByCredential, verify2FA } = useAuth();
  const [step, setStep] = useState<Step>("choose");
  const [method, setMethod] = useState<Method>("email");
  const [credential, setCredential] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [toastMessage, setToastMessage] = useState("");
  
  const [pendingUser, setPendingUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (step !== "otp" || timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [step, timer]);

  const requestBackendOtp = async (targetCredential: string) => {
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: targetCredential }),
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage("🔒 " + data.message);
      } else {
        setError(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setError("Failed to reach server to send OTP.");
    }
    setTimeout(() => setToastMessage(""), 6000);
  };

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credential.trim()) return setError("Please enter your " + (method === "email" ? "email" : "phone number") + ".");
    
    setLoading(true);
    const result = await getUserByCredential(credential);
    setLoading(false);
    
    if (result.error) return setError(result.error);
    if (result.user) {
      setPendingUser(result.user);
      setStep("otp");
      setTimer(60);
      const credentialToUse = method === "email" ? result.user.email : result.user.phone || credential;
      await requestBackendOtp(credentialToUse);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return setError("Enter all 6 digits.");
    setError("");
    setLoading(true);
    
    if (!pendingUser) return;

    try {
      const credentialToVerify = method === "email" ? pendingUser.email : pendingUser.phone || credential;
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ credential: credentialToVerify, otp }),
      });
      const data = await res.json();
      
      setLoading(false);
      if (!data.success) {
        return setError(data.message || "Invalid OTP");
      }
      
      // Session cookie is now set by the server — update context via /api/auth/me
      const meRes = await fetch("/api/auth/me", { credentials: "include" });
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.user) {
          verify2FA(meData.user);
        }
      }
      setStep("success");
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err) {
      setLoading(false);
      setError("Failed to verify OTP with server.");
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-4 relative">
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900/90 backdrop-blur-md text-white text-sm font-medium px-6 py-3 rounded-2xl shadow-2xl animate-fade-in border border-gray-700/50 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-green-400" />
          {toastMessage}
        </div>
      )}

      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="flex items-center gap-2 mb-1">
              <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
                <Scale className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900 tracking-tight">Lexora</span>
            </div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-blue-500 uppercase">Legal Copilot</p>
          </div>

          {step === "choose" && (
            <div>
              <div className="text-center mb-8">
                <h1 className="text-xl font-bold text-gray-900 mb-1">Passwordless Login</h1>
                <p className="text-sm text-gray-500">2-factor verification keeps your account safe.</p>
              </div>

              <div className="space-y-3">
                <button onClick={() => { setMethod("email"); setCredential(""); setStep("enter"); setError(""); }} className="group w-full flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:border-blue-400 hover:bg-blue-50/40 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
                      <Mail className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-gray-900">Continue with Email</p>
                      <p className="text-[11px] text-gray-500">OTP sent to your inbox</p>
                    </div>
                  </div>
                  <div className="h-5 w-5 rounded-full border-2 border-gray-200 group-hover:border-blue-500 transition-colors" />
                </button>

                <button onClick={() => { setMethod("phone"); setCredential(""); setStep("enter"); setError(""); }} className="group w-full flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center">
                      <Smartphone className="h-5 w-5 text-gray-700" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-gray-900">Continue with Phone</p>
                      <p className="text-[11px] text-gray-500">OTP via SMS</p>
                    </div>
                  </div>
                  <div className="h-5 w-5 rounded-full border-2 border-gray-200 group-hover:border-indigo-500 transition-colors" />
                </button>
              </div>

              <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                <ShieldCheck className="h-3.5 w-3.5 text-green-500" /> 256-bit encrypted · Private
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col items-center gap-3 text-center">
                 <Link href="/signup" className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-200 font-semibold text-sm hover:bg-gray-100 transition-colors shadow-sm">
                   Create New Account
                 </Link>
                 <Link href="/login" className="text-xs text-blue-600 font-bold hover:text-blue-700">Use standard login</Link>
              </div>
            </div>
          )}

          {step === "enter" && (
            <div>
              <button onClick={() => { setStep("choose"); setError(""); }} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>

              <div className="mb-6">
                <h1 className="text-xl font-bold text-gray-900 mb-1">
                  {method === "email" ? "Enter your email" : "Enter your phone number"}
                </h1>
                <p className="text-sm text-gray-500">
                  We'll send a 6-digit OTP to verify your identity.
                </p>
              </div>

              <form onSubmit={handleCredentialSubmit} className="space-y-4">
                <div className="relative">
                  <input type={method === "email" ? "email" : "tel"} value={credential} onChange={(e) => { setCredential(e.target.value); setError(""); }} placeholder={method === "email" ? "you@lawfirm.com" : "+91 98765 43210"} autoFocus className={cn("w-full pl-4 pr-10 py-3.5 rounded-xl border-2 text-sm focus:outline-none transition-all", error ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-500 bg-white")} />
                </div>
                {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
                <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 disabled:opacity-60">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending OTP…</> : "Send OTP"}
                </button>
              </form>
            </div>
          )}

          {step === "otp" && pendingUser && (
            <div>
              <button onClick={() => { setStep("enter"); setError(""); setOtp(""); }} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>

              <div className="mb-6 text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 border border-blue-100 mb-4">
                  {method === "email" ? <Mail className="h-6 w-6 text-blue-600" /> : <Smartphone className="h-6 w-6 text-blue-600" />}
                </div>
                <h1 className="text-xl font-bold text-gray-900 mb-1">Verify Login</h1>
                <p className="text-sm text-gray-500">
                  6-digit OTP sent to<br />
                  <span className="font-semibold text-gray-800">{credential}</span>
                </p>
              </div>

              <form onSubmit={handleOtpVerify} className="space-y-5">
                <OTPInput value={otp} onChange={setOtp} disabled={loading} />
                {error && <p className="text-xs text-red-600 font-medium text-center">{error}</p>}
                <div className="flex items-center justify-center gap-2 text-[12px] text-gray-500">
                  {timer > 0 ? (
                    <>Resend OTP in <span className="font-bold text-blue-600">{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}</span></>
                  ) : (
                    <button type="button" onClick={() => { setTimer(60); setOtp(""); requestBackendOtp(method === "email" && pendingUser ? pendingUser.email : credential); }} className="flex items-center gap-1 text-blue-600 font-semibold hover:text-blue-700">
                      <RefreshCw className="h-3 w-3" /> Resend OTP
                    </button>
                  )}
                </div>
                <button type="submit" disabled={loading || otp.length < 6} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 disabled:opacity-50">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : "Verify & Sign In"}
                </button>
              </form>
            </div>
          )}

          {step === "success" && (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 border-4 border-green-50 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Verified!</h2>
              <p className="text-sm text-gray-500">Redirecting to workspace…</p>
              <Loader2 className="h-4 w-4 animate-spin text-blue-600 mt-4" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
