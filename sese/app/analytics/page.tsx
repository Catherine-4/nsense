"use client";

// Analytics — charts and summary stats, all derived from localStorage data.
// No mock/fake data is ever shown here.

import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { CategoryPieChart, MonthlyBarChart, TrendLineChart } from "@/components/Charts";
import { AIInsights } from "@/components/AIInsights";
import { getExpenses } from "@/lib/storage";
import { Expense } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";

export default function AnalyticsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setExpenses(getExpenses());
    setLoaded(true);
  }, []);

  const categoryData = useMemo(() => {
    const totals = new Map<string, number>();
    for (const e of expenses) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
    return Array.from(totals, ([category, total]) => ({ category, total })).sort(
      (a, b) => b.total - a.total
    );
  }, [expenses]);

  const monthlyData = useMemo(() => {
    // Group by sortable "yyyy-MM" key first, then format the label for display.
    const totals = new Map<string, number>();
    for (const e of expenses) {
      const key = format(parseISO(e.date), "yyyy-MM");
      totals.set(key, (totals.get(key) ?? 0) + e.amount);
    }
    return Array.from(totals, ([key, total]) => ({ key, total }))
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((d) => ({ month: format(parseISO(`${d.key}-01`), "MMM yyyy"), total: d.total }));
  }, [expenses]);

  const trendData = useMemo(() => {
    // Group by ISO date first (so dates always sort correctly), then format
    // the label for display last.
    const totals = new Map<string, number>();
    for (const e of expenses) totals.set(e.date, (totals.get(e.date) ?? 0) + e.amount);
    return Array.from(totals, ([isoDate, total]) => ({ isoDate, total }))
      .sort((a, b) => new Date(a.isoDate).getTime() - new Date(b.isoDate).getTime())
      .map((d) => ({ date: format(parseISO(d.isoDate), "dd MMM"), total: d.total }));
  }, [expenses]);

  const stats = useMemo(() => {
    const count = expenses.length;
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const average = count > 0 ? total / count : 0;
    const highestCategory = categoryData[0]?.category ?? "—";
    const largest = expenses.reduce<Expense | null>(
      (max, e) => (!max || e.amount > max.amount ? e : max),
      null
    );
    return { count, average, highestCategory, largest };
  }, [expenses, categoryData]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex flex-1 flex-col overflow-y-auto">
        <Header
          title="Analytics"
          subtitle="Where your money goes, over time"
          onMenuClick={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 space-y-6 p-4 sm:p-6">
          {loaded && <AIInsights expenses={expenses} />}

          {!loaded ? (
            <div className="h-96 animate-pulse rounded-xl border border-border bg-panel dark:border-border-dark dark:bg-panel-dark" />
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-panel px-6 py-20 text-center dark:border-border-dark dark:bg-panel-dark">
              <p className="font-display text-base font-semibold text-ink dark:text-white">
                Nothing to analyze yet
              </p>
              <p className="mt-1 max-w-xs text-sm text-ink/45 dark:text-slate-400">
                Add a few expenses and your charts will appear here automatically.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Average spending" value={formatCurrency(stats.average)} />
                <StatCard label="Top category" value={stats.highestCategory} />
                <StatCard
                  label="Largest expense"
                  value={stats.largest ? formatCurrency(stats.largest.amount) : "—"}
                />
                <StatCard label="Transactions" value={stats.count.toString()} />
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <ChartCard title="Spending by category">
                  <CategoryPieChart data={categoryData} />
                </ChartCard>
                <ChartCard title="Monthly spending">
                  <MonthlyBarChart data={monthlyData} />
                </ChartCard>
              </div>

              <ChartCard title="Spending trend">
                <TrendLineChart data={trendData} />
              </ChartCard>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-panel p-5 shadow-card dark:border-border-dark dark:bg-panel-dark">
      <p className="text-[13px] font-medium text-ink/50 dark:text-slate-400">{label}</p>
      <p className="mt-2 truncate font-mono text-xl font-semibold tabular tracking-tight text-ink dark:text-white">
        {value}
      </p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-panel p-5 shadow-card dark:border-border-dark dark:bg-panel-dark">
      <h3 className="mb-2 font-display text-sm font-bold text-ink dark:text-white">{title}</h3>
      {children}
    </div>
  );
}
