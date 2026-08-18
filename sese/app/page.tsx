"use client";

// Dashboard — the landing page. Summary cards + recent transactions.

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { DashboardCards } from "@/components/DashboardCards";
import { ExpenseTable } from "@/components/ExpenseTable";
import { ExpenseForm } from "@/components/ExpenseForm";
import { getExpenses } from "@/lib/storage";
import { Expense } from "@/types/expense";

export default function DashboardPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    setExpenses(getExpenses());
    setLoaded(true);
  }, []);

  const recent = expenses.slice(0, 5);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex flex-1 flex-col overflow-y-auto">
        <Header
          title="Dashboard"
          subtitle="Your spending at a glance"
          onMenuClick={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 space-y-6 p-4 sm:p-6">
          {!loaded ? (
            <DashboardSkeleton />
          ) : (
            <>
              <DashboardCards expenses={expenses} />

              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-ink dark:text-white">
                  Recent expenses
                </h2>
                <button
                  onClick={() => setFormOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  <Plus className="h-4 w-4" />
                  Add expense
                </button>
              </div>

              <ExpenseTable
                expenses={recent}
                onChange={setExpenses}
                showActions={false}
                onAddFirst={() => setFormOpen(true)}
              />
            </>
          )}
        </main>
      </div>

      <ExpenseForm open={formOpen} onClose={() => setFormOpen(false)} onSaved={setExpenses} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-border bg-panel dark:border-border-dark dark:bg-panel-dark" />
        ))}
      </div>
      <div className="h-64 rounded-xl border border-border bg-panel dark:border-border-dark dark:bg-panel-dark" />
    </div>
  );
}
