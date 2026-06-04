"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Scale, Mail, Eye, EyeOff, Loader2, ArrowRight,
  ShieldCheck, RefreshCw, CheckCircle2, AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as AuthUser } from "@/lib/auth-context";

// ── OTP Input Component ───────────────────────────────────────────────────────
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
          className={cn(
            "h-12 w-11 rounded-xl border-2 text-center text-lg font-bold transition-all focus:outline-none",
            value[i] ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 bg-white text-gray-900 focus:border-blue-400"
          )}
        />
      ))}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const { login, sendOTP, verifyEmail } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/dashboard";

  const [step, setStep] = useState<"form" | "otp" | "success">("form");
  const [pendingUser, setPendingUser] = useState<AuthUser | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (step !== "otp" || timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [step, timer]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 6000);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Email is required.");
    if (!password) return setError("Password is required.");

    setLoading(true);
    const result = await login(email.trim(), password, rememberMe);
    setLoading(false);

    if (result.error) return setError(result.error);
    if (result.user) {
      setPendingUser(result.user);
      setStep("otp");
      setTimer(60);
      const otpResult = await sendOTP(email.trim());
      if (otpResult.error) {
        setError(otpResult.error);
      } else {
        showToast("🔒 Verification code sent to your email.");
      }
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return setError("Enter all 6 digits.");
    setError("");
    setLoading(true);

    if (!pendingUser) return;

    const result = await verifyEmail(pendingUser.email, otp);
    setLoading(false);

    if (result.error) return setError(result.error);

    setStep("success");
    setTimeout(() => router.replace(redirectTo), 1500);
  };

  const handleResendOTP = async () => {
    if (!pendingUser) return;
    setTimer(60);
    setOtp("");
    setError("");
    const result = await sendOTP(pendingUser.email);
    if (result.error) {
      setError(result.error);
    } else {
      showToast("🔒 New verification code sent.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-white p-4 relative">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900/90 backdrop-blur-md text-white text-sm font-medium px-6 py-3 rounded-2xl shadow-2xl animate-fade-in border border-gray-700/50 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-green-400" />
          {toastMessage}
        </div>
      )}

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-2">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">Lexora</span>
          </Link>
          <p className="text-[10px] font-bold tracking-[0.2em] text-blue-500 uppercase">Legal Copilot</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">

          {/* ── Step: Form ── */}
          {step === "form" && (
            <>
              <h1 className="text-xl font-bold text-gray-900 mb-1 text-center">Welcome back</h1>
              <p className="text-sm text-gray-500 text-center mb-6">Sign in to your Lexora account</p>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(""); }}
                      placeholder="you@lawfirm.com"
                      autoFocus
                      autoComplete="email"
                      className={cn(
                        "w-full pl-10 pr-3.5 py-3 rounded-xl border-2 text-sm focus:outline-none transition-all",
                        error ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-500"
                      )}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-gray-700">Password</label>
                    <Link href="/forgot-password" className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(""); }}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className={cn(
                        "w-full pl-3.5 pr-10 py-3 rounded-xl border-2 text-sm focus:outline-none transition-all",
                        error ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-500"
                      )}
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center gap-2">
                  <input
                    id="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="remember-me" className="text-xs text-gray-600 cursor-pointer select-none">
                    Remember me for 30 days
                  </label>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-xs text-red-600 font-medium bg-red-50 rounded-lg px-3 py-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 disabled:opacity-60 mt-2"
                >
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : <>Sign In <ArrowRight className="h-4 w-4" /></>}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                <p className="text-sm text-gray-500">
                  Don&apos;t have an account?{" "}
                  <Link href="/signup" className="text-blue-600 font-bold hover:text-blue-700">Create account</Link>
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Or use <Link href="/welcome" className="text-blue-600 font-bold hover:text-blue-700">Passwordless Login</Link>
                </p>
              </div>
            </>
          )}

          {/* ── Step: OTP ── */}
          {step === "otp" && pendingUser && (
            <div className="animate-fade-up">
              <div className="mb-6 text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 border border-blue-100 mb-4">
                  <ShieldCheck className="h-6 w-6 text-blue-600" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 mb-1">Verify Login</h1>
                <p className="text-sm text-gray-500">
                  Please enter the 6-digit code sent to<br />
                  <span className="font-semibold text-gray-800">{pendingUser.email}</span>
                </p>
              </div>

              <form onSubmit={handleOtpVerify} className="space-y-5">
                <OTPInput value={otp} onChange={setOtp} disabled={loading} />

                {error && (
                  <div className="flex items-center gap-2 text-xs text-red-600 font-medium text-center bg-red-50 py-2 px-3 rounded-lg">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 text-[12px] text-gray-500">
                  {timer > 0 ? (
                    <>Resend code in <span className="font-bold text-blue-600">{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}</span></>
                  ) : (
                    <button type="button" onClick={handleResendOTP} className="flex items-center gap-1 text-blue-600 font-semibold hover:text-blue-700">
                      <RefreshCw className="h-3 w-3" /> Resend Code
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 disabled:opacity-50 mt-4"
                >
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : "Verify & Enter Workspace"}
                </button>
              </form>
            </div>
          )}

          {/* ── Step: Success ── */}
          {step === "success" && (
            <div className="flex flex-col items-center justify-center py-6 text-center animate-fade-in">
              <div className="h-16 w-16 rounded-full bg-green-100 border-4 border-green-50 flex items-center justify-center mb-4 shadow-sm">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Verified!</h2>
              <p className="text-sm text-gray-500">Loading your workspace…</p>
              <Loader2 className="h-4 w-4 animate-spin text-blue-600 mt-4" />
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          <Link href="/" className="hover:text-gray-600">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
