// Single source of truth for the shape of an expense and its categories.

export const CATEGORIES = [
  "Food",
  "Transport",
  "Rent",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Education",
  "Health",
  "Other",
] as const;

export type ExpenseCategory = (typeof CATEGORIES)[number];

export interface Expense {
  id: string;
  date: string; // ISO date string, e.g. "2026-08-14"
  description: string;
  category: ExpenseCategory;
  amount: number; // stored in UGX as a plain number
  createdAt: string; // ISO timestamp — used as a tiebreaker when sorting by date
}

export type SortField = "date" | "amount";
export type SortDirection = "asc" | "desc";
