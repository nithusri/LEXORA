"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Scale, Sparkles, FileText, Search, Users, Shield,
  ArrowRight, CheckCircle2, Zap, Lock, Globe
} from "lucide-react";

const FEATURES = [
  { icon: Sparkles, title: "AI Drafting Engine", desc: "Generate bail applications, petitions & notices in minutes with AI." },
  { icon: Search, title: "Case Law Research", desc: "Search 5M+ Supreme Court & High Court judgments instantly." },
  { icon: FileText, title: "Smart Documents", desc: "Upload FIRs, orders, and contracts — AI extracts key facts automatically." },
  { icon: Users, title: "Team Workspace", desc: "Collaborate securely with partners, associates, and clerks." },
  { icon: Shield, title: "Bank-Grade Security", desc: "256-bit encryption. Your client data stays private, always." },
  { icon: Zap, title: "Real-Time Analysis", desc: "Confidence scores, risk flags, and formatting checks as you draft." },
];

const PLANS = [
  { name: "Solo", price: "₹999", per: "/mo", desc: "For individual lawyers", features: ["5 active cases", "50 AI drafts/mo", "Case law search", "Email support"], cta: "Start Free Trial", highlight: false },
  { name: "Firm", price: "₹3,999", per: "/mo", desc: "For growing law firms", features: ["Unlimited cases", "Unlimited drafts", "Team workspace (5 users)", "Priority support", "Custom branding"], cta: "Start Free Trial", highlight: true },
  { name: "Enterprise", price: "Custom", per: "", desc: "For large firms & courts", features: ["Unlimited everything", "Dedicated instance", "API access", "SLA guarantee", "On-premise option"], cta: "Contact Sales", highlight: false },
];

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [user, loading, router]);

  if (loading || user) return null;

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <Scale className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">Lexora</span>
            <span className="hidden sm:block text-[10px] font-bold text-blue-500 uppercase tracking-widest ml-1">Legal Copilot</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</a>
            <a href="#contact" className="hover:text-gray-900 transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors px-3 py-1.5">Log in</Link>
            <Link href="/signup" className="flex items-center gap-1.5 text-sm font-semibold bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
              Get Started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-blue-100">
          <Sparkles className="h-3.5 w-3.5" /> AI-Powered Legal Platform for India
        </div>
        <h1 className="text-5xl sm:text-6xl font-black text-gray-900 leading-tight mb-6 tracking-tight">
          Draft faster.<br />Research smarter.<br /><span className="text-blue-600">Win more cases.</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Lexora is the AI legal copilot built for Indian lawyers — automate drafting, instant case law research, and secure team collaboration in one platform.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/signup" className="flex items-center gap-2 bg-blue-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 text-base">
            Start Free Trial <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="flex items-center gap-2 border-2 border-gray-200 text-gray-700 font-bold px-8 py-4 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all text-base">
            Sign in to your account
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-5 flex items-center justify-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-green-500" /> 14-day free trial · No credit card required
        </p>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-black text-gray-900 mb-3">Everything you need to practice smarter</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Built specifically for the Indian legal system — from district courts to the Supreme Court.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all group">
                <div className="h-12 w-12 rounded-xl bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center mb-4 transition-colors">
                  <f.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-black text-gray-900 mb-3">Simple, transparent pricing</h2>
          <p className="text-gray-500">Start free. Upgrade when you're ready.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan, i) => (
            <div key={i} className={`rounded-2xl p-8 border-2 flex flex-col ${plan.highlight ? "border-blue-500 bg-blue-600 text-white shadow-xl shadow-blue-200 scale-105" : "border-gray-100 bg-white"}`}>
              <div className="mb-6">
                <p className={`text-sm font-bold uppercase tracking-widest mb-1 ${plan.highlight ? "text-blue-200" : "text-blue-600"}`}>{plan.name}</p>
                <div className="flex items-end gap-1 mb-1">
                  <span className={`text-4xl font-black ${plan.highlight ? "text-white" : "text-gray-900"}`}>{plan.price}</span>
                  <span className={`text-sm font-medium pb-1 ${plan.highlight ? "text-blue-200" : "text-gray-400"}`}>{plan.per}</span>
                </div>
                <p className={`text-sm ${plan.highlight ? "text-blue-100" : "text-gray-500"}`}>{plan.desc}</p>
              </div>
              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((f, j) => (
                  <li key={j} className={`flex items-center gap-2.5 text-sm ${plan.highlight ? "text-white" : "text-gray-700"}`}>
                    <CheckCircle2 className={`h-4 w-4 shrink-0 ${plan.highlight ? "text-blue-200" : "text-green-500"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className={`text-center font-bold py-3 rounded-xl transition-all ${plan.highlight ? "bg-white text-blue-600 hover:bg-blue-50" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-gray-50 py-20">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <Globe className="h-10 w-10 text-blue-600 mx-auto mb-4" />
          <h2 className="text-3xl font-black text-gray-900 mb-3">Get in touch</h2>
          <p className="text-gray-500 mb-8">Have questions? We'd love to help.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="mailto:hello@lexora.ai" className="flex items-center justify-center gap-2 bg-white border-2 border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:border-blue-300 transition-all">
              hello@lexora.ai
            </a>
            <Link href="/signup" className="flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-all">
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center">
        <p className="text-sm text-gray-400">© 2024 Lexora AI. All rights reserved. · <Link href="/login" className="hover:text-gray-600">Login</Link> · <Link href="/signup" className="hover:text-gray-600">Sign Up</Link></p>
      </footer>
    </div>
  );
}
