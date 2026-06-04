"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  FolderOpen,
  Settings,
  Scale,
  X,
  Plus,
  Briefcase,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { LogOut } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cases",     label: "Cases",     icon: Briefcase },
  { href: "/chat",      label: "AI Chat",   icon: MessageSquare },
  { href: "/drafts",    label: "Drafts",    icon: FileText },
  { href: "/documents", label: "Documents", icon: FolderOpen },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-56 flex-col bg-white border-r border-gray-100 transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between px-4 shrink-0">
          <Link
            href="/dashboard"
            className="flex items-center gap-2"
            onClick={onClose}
          >
            <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <Scale className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-[15px] font-bold text-gray-900 tracking-tight">
              Lexora<span className="text-blue-600">AI</span>
            </span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden rounded-md p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* New Chat CTA */}
        <div className="px-3 pb-3">
          <Link
            href="/chat"
            onClick={onClose}
            className="flex items-center gap-2 w-full rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-2 text-[13px] font-medium text-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            New Chat
          </Link>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-blue-600" : "text-gray-400"
                  )}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="px-2 py-3 border-t border-gray-100 space-y-0.5">
          <Link
            href="/settings"
            onClick={onClose}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
              pathname === "/settings"
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            )}
          >
            <Settings
              className={cn(
                "h-4 w-4 shrink-0",
                pathname === "/settings" ? "text-blue-600" : "text-gray-400"
              )}
            />
            Settings
          </Link>

          {/* User row */}
          {user && (
            <div className="mt-1">
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-gray-50">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-gray-900 truncate">{user.name}</p>
                  <p className="text-[10px] text-gray-400 truncate">{user.role}</p>
                </div>
                <button onClick={logout} title="Sign out" className="text-gray-400 hover:text-red-500 transition-colors p-1">
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
