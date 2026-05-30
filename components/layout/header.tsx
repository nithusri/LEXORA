"use client";

import { Menu, Search, Bell } from "lucide-react";

export function Header({
  title,
  subtitle,
  onMenuClick,
  actions,
}: {
  title?: string;
  subtitle?: string;
  onMenuClick: () => void;
  actions?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 lg:px-5">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden -ml-1 p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {title && (
          <h1 className="text-[15px] font-semibold text-gray-900 truncate">{title}</h1>
        )}
        {subtitle && (
          <p className="text-[11px] text-gray-400 truncate">{subtitle}</p>
        )}
      </div>

      {/* Search — desktop only */}
      <div className="hidden md:flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 w-48 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100 transition-all">
        <Search className="h-3.5 w-3.5 text-gray-400 shrink-0" />
        <input
          placeholder="Search…"
          className="bg-transparent text-sm outline-none flex-1 text-gray-900 placeholder:text-gray-400"
        />
      </div>

      {actions}

      {/* Notifications */}
      <button className="relative p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
        <Bell className="h-4 w-4" />
        <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-blue-600" />
      </button>
    </header>
  );
}
