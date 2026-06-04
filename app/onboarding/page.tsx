"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { 
  User, GraduationCap, Briefcase, ClipboardList, 
  Scale, Building2, Layers, CheckCircle2, Search,
  FileText, FolderKanban, Sparkles, Lock
} from "lucide-react";
import { cn } from "@/lib/utils";

const ROLES = [
  { id: "lawyer", label: "Lawyer", icon: User },
  { id: "junior", label: "Junior", icon: GraduationCap },
  { id: "partner", label: "Partner", icon: Briefcase },
  { id: "clerk", label: "Clerk", icon: ClipboardList },
];

const PRACTICE_TYPES = [
  { id: "litigation", label: "Litigation", icon: Scale },
  { id: "corporate", label: "Corporate", icon: Building2 },
  { id: "mixed", label: "Mixed", icon: Layers },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { updateUser } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState("lawyer");
  const [practiceType, setPracticeType] = useState("litigation");

  const handleContinue = () => {
    updateUser({ role, practiceType });
    setStep(2);
    // Auto-redirect to dashboard after showing success screen
    setTimeout(() => {
      router.push("/dashboard");
    }, 2500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
        
        {step === 1 ? (
          <div className="p-8">
            {/* Header */}
            <div className="flex flex-col items-center mb-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
                  <Scale className="h-4 w-4 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900 tracking-tight">
                  Lexora
                </span>
              </div>
              <div className="w-full flex items-center gap-2 mb-6">
                <div className="h-1 flex-1 bg-blue-600 rounded-full" />
                <div className="h-1 flex-1 bg-gray-100 rounded-full" />
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest pl-2">Step 1 of 2</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Complete Your Profile</h1>
              <p className="text-sm text-gray-500">Help us personalize your experience</p>
            </div>

            <div className="space-y-6">
              {/* Role Selection */}
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-0.5">I am a</p>
                <p className="text-[11px] text-gray-500 mb-3">Select your role</p>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                        role === r.id 
                          ? "border-blue-600 bg-blue-50/50" 
                          : "border-gray-100 hover:border-blue-200 bg-white hover:bg-gray-50"
                      )}
                    >
                      {role === r.id && (
                        <div className="absolute top-2 right-2 h-4 w-4 bg-blue-600 rounded-full flex items-center justify-center shadow-sm">
                          <CheckCircle2 className="h-3 w-3 text-white" />
                        </div>
                      )}
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center mb-1 transition-colors",
                        role === r.id ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500"
                      )}>
                        <r.icon className="h-5 w-5" />
                      </div>
                      <span className={cn(
                        "text-sm font-semibold",
                        role === r.id ? "text-blue-900" : "text-gray-700"
                      )}>
                        {r.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Practice Type */}
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-0.5">Practice Type</p>
                <p className="text-[11px] text-gray-500 mb-3">Select your primary practice area</p>
                <div className="space-y-2">
                  {PRACTICE_TYPES.map((pt) => (
                    <button
                      key={pt.id}
                      onClick={() => setPracticeType(pt.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all",
                        practiceType === pt.id 
                          ? "border-blue-600 bg-blue-50/50" 
                          : "border-gray-100 hover:border-blue-200 bg-white hover:bg-gray-50"
                      )}
                    >
                      <pt.icon className={cn(
                        "h-4 w-4",
                        practiceType === pt.id ? "text-blue-600" : "text-gray-400"
                      )} />
                      <span className={cn(
                        "text-sm font-semibold flex-1 text-left",
                        practiceType === pt.id ? "text-blue-900" : "text-gray-700"
                      )}>
                        {pt.label}
                      </span>
                      {practiceType === pt.id && (
                        <CheckCircle2 className="h-4 w-4 text-blue-600" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleContinue}
                  className="w-full flex items-center justify-center p-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
                >
                  Continue
                </button>
                <div className="flex items-center justify-center gap-1.5 mt-4 text-[11px] text-gray-400">
                  <Lock className="h-3 w-3" />
                  You can update this later in settings
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Success State (Step 2) */
          <div className="p-8 min-h-[500px] flex flex-col items-center justify-center animate-fade-in text-center">
            <div className="h-16 w-16 rounded-full bg-green-100 border-4 border-green-50 flex items-center justify-center mb-6 shadow-sm">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-2">You're all set!</h1>
            <p className="text-sm text-gray-500 mb-10">Welcome to Legal Copilot. Let's get started.</p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 w-full px-4">
              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Search className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold text-gray-900 mb-1">AI Legal Research</p>
                <p className="text-[10px] text-gray-500 leading-tight">Find case laws and get instant insights.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold text-gray-900 mb-1">AI Drafting</p>
                <p className="text-[10px] text-gray-500 leading-tight">Draft legal documents in minutes.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold text-gray-900 mb-1">Workspaces</p>
                <p className="text-[10px] text-gray-500 leading-tight">Collaborate securely with your team.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold text-gray-900 mb-1">Smart Tools</p>
                <p className="text-[10px] text-gray-500 leading-tight">Save time and work smarter every day.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
