// ALL localStorage access for the app lives in this file. Components and pages
// call these functions instead of touching window.localStorage directly, so
// there is exactly one place to look if something goes wrong with persistence.

import { Expense } from "@/types/expense";

const STORAGE_KEY = "expenseflow_expenses";

function isValidExpense(value: unknown): value is Expense {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.date === "string" &&
    typeof e.description === "string" &&
    typeof e.category === "string" &&
    typeof e.amount === "number" &&
    !Number.isNaN(e.amount) &&
    typeof e.createdAt === "string"
  );
}

/** Reads all expenses from localStorage. Returns [] on the server, on first
 * run, or if the stored value is missing/corrupted — the app should never
 * crash because of bad localStorage data. */
export function getExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExpense);
  } catch {
    return [];
  }
}

function saveExpenses(expenses: Expense[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function addExpense(expense: Expense): Expense[] {
  const updated = [expense, ...getExpenses()];
  saveExpenses(updated);
  return updated;
}

export function updateExpense(id: string, changes: Partial<Omit<Expense, "id">>): Expense[] {
  const updated = getExpenses().map((e) => (e.id === id ? { ...e, ...changes } : e));
  saveExpenses(updated);
  return updated;
}

export function deleteExpense(id: string): Expense[] {
  const updated = getExpenses().filter((e) => e.id !== id);
  saveExpenses(updated);
  return updated;
}
