"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useRouter } from "next/navigation";

// ── Types ──────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  practiceType: string;
  emailVerified: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ error?: string; user?: User }>;
  signup: (data: SignupData) => Promise<{ error?: string; user?: User }>;
  getUserByCredential: (credential: string) => Promise<{ error?: string; user?: User }>;
  verify2FA: (user: User) => void;
  verifyEmail: (email: string, otp: string) => Promise<{ error?: string; user?: User }>;
  sendOTP: (email: string) => Promise<{ error?: string }>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  forgotPassword: (email: string) => Promise<{ error?: string; message?: string }>;
  resetPassword: (token: string, password: string) => Promise<{ error?: string; message?: string }>;
}

interface SignupData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: string;
  practiceType: string;
}

// ── Context ────────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Restore session from HTTP-only cookie via /api/auth/me on mount
  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!cancelled && res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(mapApiUser(data.user));
          }
        }
      } catch {
        // Network error — stay logged out
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    restoreSession();
    return () => { cancelled = true; };
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? "Login failed." };
      const mappedUser = mapApiUser(data.user);
      // Don't set user in context yet — wait for OTP verification
      return { user: mappedUser };
    } catch {
      return { error: "Unable to connect. Please check your network." };
    }
  }, []);

  // ── Signup ───────────────────────────────────────────────────────────────────
  const signup = useCallback(async (data: SignupData) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: data.password,
          role: data.role,
          practiceType: data.practiceType,
        }),
      });
      const body = await res.json();
      if (!res.ok) return { error: body.error ?? "Registration failed." };
      return { user: mapApiUser(body.user) };
    } catch {
      return { error: "Unable to connect. Please check your network." };
    }
  }, []);

  // ── Get user by credential (kept for backward-compat) ────────────────────────
  const getUserByCredential = useCallback(async (credential: string) => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data.user && (data.user.email === credential.toLowerCase().trim() || data.user.phone === credential.trim())) {
          return { user: mapApiUser(data.user) };
        }
      }
      return { error: "No account found matching this detail." };
    } catch {
      return { error: "Unable to connect." };
    }
  }, []);

  // ── Verify Email OTP ──────────────────────────────────────────────────────────
  const verifyEmail = useCallback(async (email: string, otp: string) => {
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ credential: email, otp }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.message ?? "OTP verification failed." };
      // Session cookie is now set by the server — re-fetch user
      const meRes = await fetch("/api/auth/me", { credentials: "include" });
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.user) {
          const u = mapApiUser(meData.user);
          setUser(u);
          return { user: u };
        }
      }
      return { error: "Could not restore session after verification." };
    } catch {
      return { error: "Unable to connect. Please check your network." };
    }
  }, []);

  // ── Send OTP ──────────────────────────────────────────────────────────────────
  const sendOTP = useCallback(async (email: string) => {
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: email }),
      });
      const data = await res.json();
      if (!data.success) return { error: data.message ?? "Failed to send OTP." };
      return {};
    } catch {
      return { error: "Failed to reach server." };
    }
  }, []);

  // ── verify2FA — backward compat: marks user as verified in context ────────────
  const verify2FA = useCallback((validatedUser: User) => {
    const updated = { ...validatedUser, emailVerified: true };
    setUser(updated);
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // Ignore network errors on logout
    }
    setUser(null);
    router.push("/");
  }, [router]);

  // ── Update User (local state only — DB updates via separate API) ──────────────
  const updateUser = useCallback((data: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : prev));
  }, []);

  // ── Forgot Password ───────────────────────────────────────────────────────────
  const forgotPassword = useCallback(async (email: string) => {
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? "Request failed." };
      return { message: data.message };
    } catch {
      return { error: "Unable to connect. Please check your network." };
    }
  }, []);

  // ── Reset Password ────────────────────────────────────────────────────────────
  const resetPassword = useCallback(async (token: string, password: string) => {
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? "Reset failed." };
      return { message: data.message };
    } catch {
      return { error: "Unable to connect. Please check your network." };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        getUserByCredential,
        verify2FA,
        verifyEmail,
        sendOTP,
        logout,
        updateUser,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function mapApiUser(apiUser: {
  id: string;
  name?: string | null;
  email: string;
  role?: string | null;
  practiceType?: string | null;
  practice?: string | null;
  emailVerified?: boolean;
  createdAt?: string | Date | null;
}): User {
  return {
    id: apiUser.id,
    name: apiUser.name ?? "User",
    email: apiUser.email,
    role: apiUser.role ?? "Advocate",
    practiceType: apiUser.practiceType ?? apiUser.practice ?? "Criminal Law",
    emailVerified: apiUser.emailVerified ?? false,
    createdAt: apiUser.createdAt ? new Date(apiUser.createdAt).toISOString() : new Date().toISOString(),
  };
}
