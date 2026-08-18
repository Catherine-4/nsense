// CSV generation + download logic for exporting expenses. Kept separate from
// the UI so ExpenseTable (and anywhere else) only ever calls downloadExpensesCsv().

import { Expense } from "@/types/expense";
import { format } from "date-fns";

function escapeCsvField(field: string): string {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

export function expensesToCsv(expenses: Expense[]): string {
  const header = ["Date", "Description", "Category", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    escapeCsvField(e.description),
    e.category,
    e.amount.toString(),
  ]);
  return [header, ...rows].map((row) => row.join(",")).join("\n");
}

export function downloadExpensesCsv(expenses: Expense[]): void {
  const csv = expensesToCsv(expenses);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const filename = `expenses-${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
