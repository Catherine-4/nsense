"use client";

// Primary navigation. Renders as a fixed column on desktop and a slide-in
// drawer on mobile, controlled by the `open` / `onClose` props from AppShell.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Receipt, PieChart, Wallet, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/analytics", label: "Analytics", icon: PieChart },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
          <Wallet className="h-5 w-5" strokeWidth={2.25} />
        </div>
        <div>
          <p className="font-display text-[15px] font-bold leading-none tracking-tight text-ink dark:text-white">
            ExpenseFlow
          </p>
          <p className="mt-1 text-[11px] leading-none text-ink/40 dark:text-slate-400">
            Personal finance
          </p>
        </div>
      </div>

      <div className="ledger-divider mx-6 h-px text-ink/40 dark:text-slate-500" />

      <nav className="flex-1 space-y-1 px-4 py-5" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary-light text-primary dark:bg-primary/15 dark:text-white"
                  : "text-ink/60 hover:bg-ink/[0.04] hover:text-ink dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  isActive ? "text-primary dark:text-white" : "text-ink/40 dark:text-slate-500"
                )}
                strokeWidth={2}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-5 text-[11px] leading-relaxed text-ink/35 dark:text-slate-500">
        Data stays on this device — stored in your browser only.
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-panel dark:border-border-dark dark:bg-panel-dark lg:block">
        {content}
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none"
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-ink/40 transition-opacity",
            open ? "opacity-100" : "opacity-0"
          )}
          onClick={onClose}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[80vw] bg-panel shadow-panel transition-transform duration-200 dark:bg-panel-dark",
            open ? "translate-x-0" : "-translate-x-full"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="absolute right-3 top-4 rounded-lg p-1.5 text-ink/50 hover:bg-ink/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
          {content}
        </div>
      </div>
    </>
  );
}
