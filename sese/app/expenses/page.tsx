"use client";

// Full expenses list: search, category filter, sortable columns, edit,
// delete, and CSV export. All reads/writes go through lib/storage.ts.

import { useEffect, useMemo, useState } from "react";
import { Plus, Download } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ExpenseTable } from "@/components/ExpenseTable";
import { ExpenseForm } from "@/components/ExpenseForm";
import { getExpenses } from "@/lib/storage";
import { downloadExpensesCsv } from "@/lib/csv";
import { CATEGORIES, Expense, SortDirection, SortField } from "@/types/expense";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  useEffect(() => {
    setExpenses(getExpenses());
    setLoaded(true);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = expenses.filter((e) => {
      const matchesQuery =
        !q || e.description.toLowerCase().includes(q) || e.category.toLowerCase().includes(q);
      const matchesCategory = category === "All" || e.category === category;
      return matchesQuery && matchesCategory;
    });

    result = [...result].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      if (sortField === "amount") return (a.amount - b.amount) * dir;
      return (new Date(a.date).getTime() - new Date(b.date).getTime()) * dir;
    });

    return result;
  }, [expenses, query, category, sortField, sortDirection]);

  const handleSortChange = (field: SortField) => {
    if (field === sortField) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error("No expenses to export");
      return;
    }
    downloadExpensesCsv(filtered);
    toast.success("CSV downloaded");
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex flex-1 flex-col overflow-y-auto">
        <Header
          title="Expenses"
          subtitle={`${filtered.length} of ${expenses.length} transactions`}
          onMenuClick={() => setMobileNavOpen(true)}
          search={{ value: query, onChange: setQuery, placeholder: "Search description or category" }}
        />

        <main className="flex-1 space-y-4 p-4 sm:p-6">
          {/* Mobile search (Header's search box is desktop-only) */}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search description or category"
            aria-label="Search description or category"
            className="w-full rounded-lg border border-border bg-panel px-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-panel-dark dark:text-white md:hidden"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
              {["All", ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    category === cat
                      ? "border-primary bg-primary-light text-primary dark:bg-primary/15 dark:text-white"
                      : "border-border text-ink/55 hover:bg-ink/[0.03] dark:border-border-dark dark:text-slate-400 dark:hover:bg-white/5"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex shrink-0 gap-2">
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-ink/70 hover:bg-ink/[0.03] dark:border-border-dark dark:text-slate-300 dark:hover:bg-white/5"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
              <button
                onClick={() => {
                  setEditingExpense(null);
                  setFormOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
              >
                <Plus className="h-4 w-4" />
                Add expense
              </button>
            </div>
          </div>

          {!loaded ? (
            <div className="h-64 animate-pulse rounded-xl border border-border bg-panel dark:border-border-dark dark:bg-panel-dark" />
          ) : (
            <ExpenseTable
              expenses={filtered}
              onChange={setExpenses}
              onEdit={(expense) => {
                setEditingExpense(expense);
                setFormOpen(true);
              }}
              onAddFirst={() => {
                setEditingExpense(null);
                setFormOpen(true);
              }}
              sort={{ field: sortField, direction: sortDirection, onChange: handleSortChange }}
            />
          )}
        </main>
      </div>

      <ExpenseForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={setExpenses}
        editingExpense={editingExpense}
      />
    </div>
  );
}
