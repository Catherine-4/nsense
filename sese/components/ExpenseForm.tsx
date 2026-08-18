"use client";

// Add / edit expense modal. Validates with Zod + React Hook Form, then
// writes through lib/storage.ts — never touches localStorage directly.

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES, Expense } from "@/types/expense";
import { addExpense, updateExpense } from "@/lib/storage";
import { todayIso } from "@/lib/utils";

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: "Category is required" }) }),
  amount: z.coerce.number({ invalid_type_error: "Amount is required" }).gt(0, "Amount must be greater than 0"),
});

type FormValues = z.infer<typeof schema>;

interface ExpenseFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: (expenses: Expense[]) => void;
  editingExpense?: Expense | null;
}

export function ExpenseForm({ open, onClose, onSaved, editingExpense }: ExpenseFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: todayIso(),
      description: "",
      category: "Food",
      amount: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingExpense) {
      reset({
        date: editingExpense.date,
        description: editingExpense.description,
        category: editingExpense.category,
        amount: editingExpense.amount,
      });
    } else {
      reset({ date: todayIso(), description: "", category: "Food", amount: 0 });
    }
  }, [open, editingExpense, reset]);

  if (!open) return null;

  const onSubmit = (values: FormValues) => {
    let updated: Expense[];
    if (editingExpense) {
      updated = updateExpense(editingExpense.id, values);
      toast.success("Expense updated");
    } else {
      updated = addExpense({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        ...values,
      });
      toast.success("Expense added");
    }
    onSaved(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-form-title"
        className="relative w-full max-w-md rounded-t-2xl border border-border bg-panel p-6 shadow-panel dark:border-border-dark dark:bg-panel-dark sm:rounded-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="expense-form-title" className="font-display text-lg font-bold text-ink dark:text-white">
            {editingExpense ? "Edit expense" : "Add expense"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-ink/50 hover:bg-ink/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-slate-300">
              Date
            </label>
            <input
              id="date"
              type="date"
              {...register("date")}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-white/5 dark:text-white"
            />
            {errors.date && <p className="mt-1 text-xs text-destructive">{errors.date.message}</p>}
          </div>

          <div>
            <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-slate-300">
              Amount (UGX)
            </label>
            <input
              id="amount"
              type="number"
              step="1"
              min="0"
              placeholder="0"
              {...register("amount")}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 font-mono text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-white/5 dark:text-white"
            />
            {errors.amount && <p className="mt-1 text-xs text-destructive">{errors.amount.message}</p>}
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-slate-300">
              Category
            </label>
            <select
              id="category"
              {...register("category")}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-white/5 dark:text-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-destructive">{errors.category.message}</p>}
          </div>

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-slate-300">
              Description
            </label>
            <input
              id="description"
              type="text"
              placeholder="e.g. Lunch at Cafe Javas"
              {...register("description")}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-white/5 dark:text-white"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-ink/70 hover:bg-ink/[0.03] dark:border-border-dark dark:text-slate-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {editingExpense ? "Save changes" : "Add expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
