"use client";

// The four summary cards at the top of the Dashboard. Pure presentation —
// all totals are computed here from the expenses array passed in as a prop.

import { Wallet, CalendarDays, Receipt, TrendingUp } from "lucide-react";
import { isSameMonth, parseISO } from "date-fns";
import { Expense } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";

interface DashboardCardsProps {
  expenses: Expense[];
}

export function DashboardCards({ expenses }: DashboardCardsProps) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const now = new Date();
  const thisMonthTotal = expenses
    .filter((e) => isSameMonth(parseISO(e.date), now))
    .reduce((sum, e) => sum + e.amount, 0);

  const count = expenses.length;

  const largest = expenses.reduce<Expense | null>(
    (max, e) => (!max || e.amount > max.amount ? e : max),
    null
  );

  const cards = [
    {
      label: "Total spending",
      value: formatCurrency(total),
      icon: Wallet,
      accent: "text-primary bg-primary-light dark:bg-primary/15",
    },
    {
      label: "This month",
      value: formatCurrency(thisMonthTotal),
      icon: CalendarDays,
      accent: "text-success bg-success-light dark:bg-success/15",
    },
    {
      label: "Transactions",
      value: count.toString(),
      icon: Receipt,
      accent: "text-warning bg-warning-light dark:bg-warning/15",
    },
    {
      label: "Largest expense",
      value: largest ? formatCurrency(largest.amount) : formatCurrency(0),
      sub: largest?.description,
      icon: TrendingUp,
      accent: "text-destructive bg-destructive-light dark:bg-destructive/15",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: i * 0.04 }}
          className="rounded-xl border border-border bg-panel p-5 shadow-card dark:border-border-dark dark:bg-panel-dark"
        >
          <div className="flex items-start justify-between">
            <p className="text-[13px] font-medium text-ink/50 dark:text-slate-400">{card.label}</p>
            <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}>
              <card.icon className="h-4 w-4" strokeWidth={2.25} />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular tracking-tight text-ink dark:text-white">
            {card.value}
          </p>
          {card.sub && (
            <p className="mt-1 truncate text-xs text-ink/40 dark:text-slate-500">{card.sub}</p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
