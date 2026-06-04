"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Scale, Eye, EyeOff, Loader2, CheckCircle2, ArrowRight,
  User, Mail, Smartphone, ShieldCheck, RefreshCw, AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as AuthUser } from "@/lib/auth-context";

const ROLES = ["Lawyer", "Junior Lawyer", "Partner", "Advocate Clerk", "Legal Consultant"];
const PRACTICE = ["Litigation", "Corporate", "Family Law", "Criminal", "Civil", "Mixed"];

// ── OTP Input ─────────────────────────────────────────────────────────────────
function OTPInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handle = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const arr = value.padEnd(6, " ").split("");
    arr[i] = v || " ";
    const next = arr.join("").trimEnd();
    onChange(next);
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

// ── Password Strength ─────────────────────────────────────────────────────────
function PasswordStrength({ password }: { password: string }) {
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "bg-red-400", "bg-amber-400", "bg-blue-500", "bg-green-500"];
  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={cn("h-1 flex-1 rounded-full transition-all", i <= score ? colors[score] : "bg-gray-200")} />
        ))}
      </div>
      <p className={`text-[10px] font-semibold ${score < 2 ? "text-red-500" : score < 4 ? "text-amber-600" : "text-green-600"}`}>{labels[score]}</p>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function SignupPage() {
  const { signup, sendOTP, verifyEmail } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<"form" | "otp" | "success">("form");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "", role: "Lawyer", practiceType: "Litigation" });
  const [pendingUser, setPendingUser] = useState<AuthUser | null>(null);

  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [toastMessage, setToastMessage] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError("");
  };

  useEffect(() => {
    if (step !== "otp" || timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [step, timer]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 6000);
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("Full name is required.");
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Valid email is required.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    const result = await signup({
      name: form.name,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
      role: form.role,
      practiceType: form.practiceType,
    });
    setLoading(false);

    if (result.error) return setError(result.error);
    if (result.user) {
      setPendingUser(result.user);
      setStep("otp");
      setTimer(60);
      showToast("🔒 Verification code sent to your email.");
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
    setTimeout(() => router.replace("/onboarding"), 1500);
  };

  const resendOtp = async () => {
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-white p-4 py-10 relative">

      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900/90 backdrop-blur-md text-white text-sm font-medium px-6 py-3 rounded-2xl shadow-2xl animate-fade-in border border-gray-700/50 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-green-400" />
          {toastMessage}
        </div>
      )}

      <div className="w-full max-w-sm">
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
              <h1 className="text-xl font-bold text-gray-900 mb-1 text-center">Create your account</h1>
              <p className="text-sm text-gray-500 text-center mb-6">Join thousands of lawyers using Lexora</p>

              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input type="text" value={form.name} onChange={set("name")} placeholder="Adv. Arjun Sharma" autoComplete="name"
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all bg-white" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input type="email" value={form.email} onChange={set("email")} placeholder="you@lawfirm.com" autoComplete="email"
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all bg-white" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Phone <span className="font-normal text-gray-400">(optional)</span></label>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" autoComplete="tel"
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all bg-white" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Role</label>
                    <select value={form.role} onChange={set("role")} className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all bg-white">
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Practice</label>
                    <select value={form.practiceType} onChange={set("practiceType")} className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all bg-white">
                      {PRACTICE.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input type={showPass ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="Min. 8 characters" autoComplete="new-password"
                      className="w-full pl-3.5 pr-10 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm focus:outline-none transition-all bg-white" />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <PasswordStrength password={form.password} />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <input type="password" value={form.confirmPassword} onChange={set("confirmPassword")} placeholder="Repeat password" autoComplete="new-password"
                      className={cn(
                        "w-full pl-3.5 pr-3.5 py-3 rounded-xl border-2 text-sm focus:outline-none transition-all bg-white",
                        form.confirmPassword && form.password !== form.confirmPassword ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-500"
                      )} />
                    {form.confirmPassword && form.password === form.confirmPassword && (
                      <CheckCircle2 className="absolute right-3 top-3.5 h-4 w-4 text-green-500" />
                    )}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-xs text-red-600 font-medium bg-red-50 rounded-lg px-3 py-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 disabled:opacity-60 mt-4">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : <>Create Account <ArrowRight className="h-4 w-4" /></>}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                <p className="text-sm text-gray-500">
                  Already have an account?{" "}
                  <Link href="/login" className="text-blue-600 font-bold hover:text-blue-700">Sign in</Link>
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
                <h1 className="text-xl font-bold text-gray-900 mb-1">Verify your email</h1>
                <p className="text-sm text-gray-500">
                  We&apos;ve sent a secure 6-digit code to<br />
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
                    <>Resend in <span className="font-bold text-blue-600">{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}</span></>
                  ) : (
                    <button type="button" onClick={resendOtp} className="flex items-center gap-1 text-blue-600 font-semibold hover:text-blue-700">
                      <RefreshCw className="h-3 w-3" /> Resend Code
                    </button>
                  )}
                </div>

                <button type="submit" disabled={loading || otp.length < 6}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 disabled:opacity-50 mt-4">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : "Verify & Activate Account"}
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
              <h2 className="text-xl font-bold text-gray-900 mb-1">Account Verified!</h2>
              <p className="text-sm text-gray-500">Redirecting to onboarding…</p>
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
