"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Scale, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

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

function ResetPasswordForm() {
  const { resetPassword } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Invalid or missing reset token. Please request a new password reset link.");
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) return setError("Invalid reset link.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    const result = await resetPassword(token, password);
    setLoading(false);

    if (result.error) return setError(result.error);
    setSuccess(true);
    setTimeout(() => router.replace("/login"), 3000);
  };

  if (success) {
    return (
      <div className="text-center py-4">
        <div className="h-16 w-16 rounded-full bg-green-100 border-4 border-green-50 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Password Updated!</h2>
        <p className="text-sm text-gray-500 mb-4">Your password has been reset successfully.</p>
        <p className="text-xs text-gray-400">Redirecting to sign in…</p>
        <Loader2 className="h-4 w-4 animate-spin text-blue-600 mt-3 mx-auto" />
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 text-center">
        <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 border border-blue-100 mb-4">
          <Lock className="h-6 w-6 text-blue-600" />
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Set new password</h1>
        <p className="text-sm text-gray-500">Choose a strong password for your Lexora account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5">New Password</label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              disabled={!token}
              className={cn(
                "w-full pl-3.5 pr-10 py-3 rounded-xl border-2 text-sm focus:outline-none transition-all",
                error ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-500"
              )}
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrength password={password} />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5">Confirm Password</label>
          <div className="relative">
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }}
              placeholder="Repeat new password"
              autoComplete="new-password"
              disabled={!token}
              className={cn(
                "w-full pl-3.5 pr-10 py-3 rounded-xl border-2 text-sm focus:outline-none transition-all",
                confirmPassword && password !== confirmPassword ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-500"
              )}
            />
            {confirmPassword && password === confirmPassword && (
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

        <button
          type="submit"
          disabled={loading || !token}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 disabled:opacity-60 transition-colors shadow-md shadow-blue-200"
        >
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</> : "Update Password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-white p-4">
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
          <Suspense fallback={<div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>}>
            <ResetPasswordForm />
          </Suspense>
        </div>

        <div className="mt-6 pt-0 text-center">
          <Link href="/login" className="text-sm text-blue-600 font-semibold hover:text-blue-700">← Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
