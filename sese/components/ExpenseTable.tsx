"use client";

// Renders a list of expenses as a responsive table. Owns nothing about
// where the data comes from — search/filter/sort state lives in the parent
// page; this component just displays what it's given and reports actions.

import { useState } from "react";
import { Pencil, Trash2, Inbox, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { Expense, SortDirection, SortField } from "@/types/expense";
import { deleteExpense } from "@/lib/storage";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

const CATEGORY_STYLES: Record<string, string> = {
  Food: "bg-success-light text-success dark:bg-success/15",
  Transport: "bg-primary-light text-primary dark:bg-primary/15",
  Rent: "bg-destructive-light text-destructive dark:bg-destructive/15",
  Utilities: "bg-warning-light text-warning dark:bg-warning/15",
  Shopping: "bg-primary-light text-primary dark:bg-primary/15",
  Entertainment: "bg-warning-light text-warning dark:bg-warning/15",
  Education: "bg-success-light text-success dark:bg-success/15",
  Health: "bg-destructive-light text-destructive dark:bg-destructive/15",
  Other: "bg-ink/5 text-ink/60 dark:bg-white/10 dark:text-slate-300",
};

interface ExpenseTableProps {
  expenses: Expense[];
  onChange: (expenses: Expense[]) => void;
  onEdit?: (expense: Expense) => void;
  onAddFirst?: () => void;
  showActions?: boolean;
  sort?: { field: SortField; direction: SortDirection; onChange: (field: SortField) => void };
}

export function ExpenseTable({
  expenses,
  onChange,
  onEdit,
  onAddFirst,
  showActions = true,
  sort,
}: ExpenseTableProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    const updated = deleteExpense(id);
    onChange(updated);
    toast.success("Expense deleted");
    setConfirmId(null);
  };

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-panel px-6 py-16 text-center dark:border-border-dark dark:bg-panel-dark">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary dark:bg-primary/15">
          <Inbox className="h-6 w-6" />
        </div>
        <p className="mt-4 font-display text-base font-semibold text-ink dark:text-white">
          No expenses yet
        </p>
        <p className="mt-1 max-w-xs text-sm text-ink/45 dark:text-slate-400">
          Add your first expense to start tracking where your money goes.
        </p>
        {onAddFirst && (
          <button
            onClick={onAddFirst}
            className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Add expense
          </button>
        )}
      </div>
    );
  }

  const SortHeader = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => sort?.onChange(field)}
      className={cn(
        "flex items-center gap-1 text-left font-medium",
        sort?.field === field ? "text-ink dark:text-white" : "text-ink/45 dark:text-slate-400"
      )}
    >
      {label}
      {sort?.field === field &&
        (sort.direction === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-panel shadow-card dark:border-border-dark dark:bg-panel-dark">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide dark:border-border-dark">
              <th className="px-5 py-3">
                {sort ? <SortHeader field="date" label="Date" /> : <span className="text-ink/45 dark:text-slate-400">Date</span>}
              </th>
              <th className="px-5 py-3 text-left font-medium text-ink/45 dark:text-slate-400">Description</th>
              <th className="px-5 py-3 text-left font-medium text-ink/45 dark:text-slate-400">Category</th>
              <th className="px-5 py-3 text-right">
                {sort ? (
                  <div className="flex justify-end">
                    <SortHeader field="amount" label="Amount" />
                  </div>
                ) : (
                  <span className="text-ink/45 dark:text-slate-400">Amount</span>
                )}
              </th>
              {showActions && <th className="px-5 py-3 text-right font-medium text-ink/45 dark:text-slate-400">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="border-b border-border last:border-0 hover:bg-ink/[0.02] dark:border-border-dark dark:hover:bg-white/[0.03]"
              >
                <td className="whitespace-nowrap px-5 py-3.5 text-ink/70 dark:text-slate-300">
                  {formatDate(expense.date)}
                </td>
                <td className="px-5 py-3.5 text-ink dark:text-white">{expense.description}</td>
                <td className="px-5 py-3.5">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                      CATEGORY_STYLES[expense.category] ?? CATEGORY_STYLES.Other
                    )}
                  >
                    {expense.category}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono tabular text-ink dark:text-white">
                  {formatCurrency(expense.amount)}
                </td>
                {showActions && (
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => onEdit?.(expense)}
                        aria-label={`Edit ${expense.description}`}
                        className="rounded-lg p-1.5 text-ink/40 hover:bg-primary-light hover:text-primary dark:text-slate-500 dark:hover:bg-primary/15 dark:hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirmId(expense.id)}
                        aria-label={`Delete ${expense.description}`}
                        className="rounded-lg p-1.5 text-ink/40 hover:bg-destructive-light hover:text-destructive dark:text-slate-500 dark:hover:bg-destructive/15"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setConfirmId(null)} />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
            className="relative w-full max-w-sm rounded-2xl border border-border bg-panel p-6 shadow-panel dark:border-border-dark dark:bg-panel-dark"
          >
            <h3 id="confirm-delete-title" className="font-display text-base font-bold text-ink dark:text-white">
              Delete this expense?
            </h3>
            <p className="mt-1.5 text-sm text-ink/50 dark:text-slate-400">
              This can't be undone. The expense will be permanently removed.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmId(null)}
                className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-ink/70 hover:bg-ink/[0.03] dark:border-border-dark dark:text-slate-300 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmId)}
                className="flex-1 rounded-lg bg-destructive py-2.5 text-sm font-semibold text-white hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
