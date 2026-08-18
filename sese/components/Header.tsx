"use client";

// Page header: title, an optional search box (used on the Expenses page),
// theme toggle, and the mobile hamburger that opens the Sidebar drawer.

import { useEffect, useState } from "react";
import { Menu, Moon, Sun, Search } from "lucide-react";
import { useTheme } from "next-themes";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuClick: () => void;
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
}

export function Header({ title, subtitle, onMenuClick, search }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-panel/90 px-4 py-3.5 backdrop-blur dark:border-border-dark dark:bg-panel-dark/90 sm:px-6">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-lg p-1.5 text-ink/60 hover:bg-ink/5 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-lg font-bold tracking-tight text-ink dark:text-white sm:text-xl">
          {title}
        </h1>
        {subtitle && (
          <p className="hidden text-xs text-ink/45 dark:text-slate-400 sm:block">{subtitle}</p>
        )}
      </div>

      {search && (
        <div className="relative hidden w-64 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35 dark:text-slate-500" />
          <input
            type="text"
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? "Search"}
            aria-label={search.placeholder ?? "Search"}
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink/35 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>
      )}

      <button
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        aria-label="Toggle dark mode"
        className="rounded-lg border border-border p-2 text-ink/60 hover:bg-ink/5 dark:border-border-dark dark:text-slate-300 dark:hover:bg-white/10"
      >
        {mounted && resolvedTheme === "dark" ? (
          <Sun className="h-[18px] w-[18px]" />
        ) : (
          <Moon className="h-[18px] w-[18px]" />
        )}
      </button>
    </header>
  );
}
