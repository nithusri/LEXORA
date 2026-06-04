"use client";

import { useState, useEffect } from "react";
import {
  User, Bell, Shield, Palette, LogOut, Check, Scale, ChevronRight, Mail, Phone, Building2, MapPin, Loader2
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

type Tab = "profile" | "notifications" | "security" | "appearance";

const TABS = [
  { id: "profile" as Tab, label: "Profile", icon: User },
  { id: "notifications" as Tab, label: "Notifications", icon: Bell },
  { id: "security" as Tab, label: "Security", icon: Shield },
  { id: "appearance" as Tab, label: "Appearance", icon: Palette },
];

function SavedBadge({ saved }: { saved: boolean }) {
  if (!saved) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 animate-fade-up">
      <Check className="h-3 w-3" /> Saved
    </span>
  );
}

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Profile state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [firmName, setFirmName] = useState("");
  const [barNumber, setBarNumber] = useState("");
  const [city, setCity] = useState("");
  const [specialization, setSpecialization] = useState("");

  // Notification prefs
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifBrowser, setNotifBrowser] = useState(true);
  const [notifHearing, setNotifHearing] = useState(true);
  const [notifDraft, setNotifDraft] = useState(false);
  const [notifNews, setNotifNews] = useState(false);

  // Appearance
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("comfortable");
  const [fontSize, setFontSize] = useState("medium");

  useEffect(() => {
    if (user) {
      setFullName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setSpecialization(user.practiceType || "General Practice");
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    updateUser({ name: fullName, email, phone, practiceType: specialization });
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleSaveSettings = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button onClick={onChange} className={cn("relative inline-flex h-5 w-9 items-center rounded-full transition-colors", checked ? "bg-blue-600" : "bg-gray-200")}>
      <span className={cn("inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );

  if (!user) return <AuthGuard><div/></AuthGuard>;

  return (
    <AuthGuard>
      <AppShell title="Settings" subtitle="Manage your account and preferences">
        <div className="max-w-4xl">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Tab nav */}
            <nav className="sm:w-48 shrink-0">
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-left border-b border-gray-100 last:border-0", activeTab === id ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900")}>
                    <Icon className={cn("h-4 w-4 shrink-0", activeTab === id ? "text-blue-600" : "text-gray-400")} />
                    {label}
                    {activeTab === id && <ChevronRight className="h-3.5 w-3.5 ml-auto text-blue-400" />}
                  </button>
                ))}
                <div className="p-3 border-t border-gray-100 mt-1">
                  <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              </div>

              {/* Plan badge */}
              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center">
                    <Scale className="h-3.5 w-3.5 text-white" />
                  </div>
                  <p className="text-sm font-bold text-blue-900">Lexora Pro</p>
                </div>
                <p className="text-[11px] text-blue-600 leading-relaxed">Unlimited AI chats, drafts, and document analysis.</p>
                <div className="mt-2 text-[11px] text-blue-500 font-medium">Renews Jan 2025</div>
              </div>
            </nav>

            {/* Content */}
            <div className="flex-1 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
              {activeTab === "profile" && (
                <>
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-gray-900">Profile Information</h2>
                      <p className="text-xs text-gray-500 mt-0.5">Your professional details and firm information</p>
                    </div>
                    <SavedBadge saved={saved} />
                  </div>
                  <div className="p-6 space-y-5">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-xl font-bold text-white shadow-md">
                        {fullName.substring(0, 2).toUpperCase() || "LW"}
                      </div>
                      <div>
                        <button className="text-sm font-medium text-blue-600 hover:text-blue-700">Change photo</button>
                        <p className="text-xs text-gray-400 mt-0.5">JPG, PNG up to 2MB</p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5"><User className="inline h-3.5 w-3.5 mr-1 text-gray-400" /> Full Name</label>
                        <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5"><Mail className="inline h-3.5 w-3.5 mr-1 text-gray-400" /> Email Address</label>
                        <input value={email} readOnly className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500 focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5"><Phone className="inline h-3.5 w-3.5 mr-1 text-gray-400" /> Phone Number</label>
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5"><Building2 className="inline h-3.5 w-3.5 mr-1 text-gray-400" /> Firm Name</label>
                        <input value={firmName} onChange={(e) => setFirmName(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5"><Scale className="inline h-3.5 w-3.5 mr-1 text-gray-400" /> Bar Council No.</label>
                        <input value={barNumber} onChange={(e) => setBarNumber(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5"><MapPin className="inline h-3.5 w-3.5 mr-1 text-gray-400" /> City / State</label>
                        <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Area of Specialization</label>
                      <select value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        {["Litigation", "Criminal Law", "Civil Law", "Corporate Law", "Family Law", "Constitutional Law", "Tax Law", "Intellectual Property", "Real Estate", "Labour Law", "General Practice"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button onClick={handleSaveProfile} disabled={loading} className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70">
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Other tabs remain largely visually identical but use handleSaveSettings */}
              {activeTab === "notifications" && (
                <>
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                      <h2 className="text-sm font-semibold text-gray-900">Notification Preferences</h2>
                      <p className="text-xs text-gray-500 mt-0.5">Control how and when Lexora notifies you</p>
                    </div>
                    <SavedBadge saved={saved} />
                  </div>
                  <div className="p-6 space-y-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Channels</p>
                      <div className="space-y-3">
                        {[
                          { label: "Email notifications", desc: "Receive updates to your inbox", checked: notifEmail, toggle: () => setNotifEmail(!notifEmail) },
                          { label: "Browser notifications", desc: "Push alerts in your browser", checked: notifBrowser, toggle: () => setNotifBrowser(!notifBrowser) },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{item.label}</p>
                              <p className="text-xs text-gray-500">{item.desc}</p>
                            </div>
                            <Toggle checked={item.checked} onChange={item.toggle} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Events</p>
                      <div className="space-y-3">
                        {[
                          { label: "Hearing reminders", desc: "24 hours before scheduled hearings", checked: notifHearing, toggle: () => setNotifHearing(!notifHearing) },
                          { label: "Draft completions", desc: "When AI finishes generating a draft", checked: notifDraft, toggle: () => setNotifDraft(!notifDraft) },
                          { label: "Legal news digest", desc: "Weekly summary of relevant judgments", checked: notifNews, toggle: () => setNotifNews(!notifNews) },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{item.label}</p>
                              <p className="text-xs text-gray-500">{item.desc}</p>
                            </div>
                            <Toggle checked={item.checked} onChange={item.toggle} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button onClick={handleSaveSettings} className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm">
                        Save Preferences
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "security" && (
                <>
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                      <h2 className="text-sm font-semibold text-gray-900">Security</h2>
                      <p className="text-xs text-gray-500 mt-0.5">Manage your password and account security</p>
                    </div>
                    <SavedBadge saved={saved} />
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="rounded-xl border border-green-100 bg-green-50 p-4 flex items-start gap-3">
                      <Shield className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-green-800">Account is secure</p>
                        <p className="text-xs text-green-600 mt-0.5">Your account has strong security settings enabled via OTP.</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Current Password</label>
                      <input type="password" placeholder="••••••••" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">New Password</label>
                      <input type="password" placeholder="••••••••" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
                      <input type="password" placeholder="••••••••" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div className="flex justify-end pt-2">
                      <button onClick={handleSaveSettings} className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm">
                        Update Password
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "appearance" && (
                <>
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                      <h2 className="text-sm font-semibold text-gray-900">Appearance</h2>
                      <p className="text-xs text-gray-500 mt-0.5">Customize how Lexora looks for you</p>
                    </div>
                    <SavedBadge saved={saved} />
                  </div>
                  <div className="p-6 space-y-6">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-3">Theme</label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: "light", label: "Light", preview: "bg-white border-gray-200" },
                          { id: "dark", label: "Dark", preview: "bg-gray-900 border-gray-700" },
                          { id: "system", label: "System", preview: "bg-gradient-to-r from-white to-gray-900 border-gray-300" },
                        ].map((t) => (
                          <button key={t.id} onClick={() => setTheme(t.id)} className={cn("flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all", theme === t.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300")}>
                            <div className={cn("h-10 w-full rounded-lg border", t.preview)} />
                            <span className="text-xs font-medium text-gray-700">{t.label}</span>
                            {theme === t.id && <div className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-2">Interface Density</label>
                      <div className="flex gap-2">
                        {["compact", "comfortable", "spacious"].map((d) => (
                          <button key={d} onClick={() => setDensity(d)} className={cn("flex-1 rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-all", density === d ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300")}>
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-2">Font Size</label>
                      <div className="flex gap-2">
                        {["small", "medium", "large"].map((s) => (
                          <button key={s} onClick={() => setFontSize(s)} className={cn("flex-1 rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-all", fontSize === s ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300")}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button onClick={handleSaveSettings} className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm">
                        Save Appearance
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </AuthGuard>
  );
}
