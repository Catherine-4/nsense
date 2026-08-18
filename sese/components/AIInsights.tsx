"use client";

// Live "Ask AI" panel for the Analytics page. Sends the current expenses +
// one of the five prompts from lib/ai-prompts.ts to /api/insights (which
// calls OpenAI server-side) and displays the real, freshly-generated result.

import { useState } from "react";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { INSIGHT_PROMPTS } from "@/lib/ai-prompts";
import { Expense } from "@/types/expense";
import { cn } from "@/lib/utils";

interface AIInsightsProps {
  expenses: Expense[];
}

export function AIInsights({ expenses }: AIInsightsProps) {
  const [selectedId, setSelectedId] = useState(INSIGHT_PROMPTS[0].id);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = INSIGHT_PROMPTS.find((p) => p.id === selectedId)!;

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptId: selectedId, expenses }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
      } else {
        setResult(data.insight);
      }
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-panel p-5 shadow-card dark:border-border-dark dark:bg-panel-dark">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light text-primary dark:bg-primary/15">
          <Sparkles className="h-4 w-4" strokeWidth={2.25} />
        </span>
        <div>
          <h3 className="font-display text-sm font-bold text-ink dark:text-white">AI Insights</h3>
          <p className="text-xs text-ink/45 dark:text-slate-400">
            Ask an AI to analyze your actual expense data
          </p>
        </div>
      </div>

      <div className="scrollbar-thin mt-4 flex gap-2 overflow-x-auto pb-1">
        {INSIGHT_PROMPTS.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedId(p.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              selectedId === p.id
                ? "border-primary bg-primary-light text-primary dark:bg-primary/15 dark:text-white"
                : "border-border text-ink/55 hover:bg-ink/[0.03] dark:border-border-dark dark:text-slate-400 dark:hover:bg-white/5"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <p className="mt-2.5 text-xs text-ink/45 dark:text-slate-400">{selected.purpose}</p>

      <button
        onClick={handleGenerate}
        disabled={loading || expenses.length === 0}
        className="mt-4 flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate insight
          </>
        )}
      </button>

      {expenses.length === 0 && (
        <p className="mt-2 text-xs text-ink/40 dark:text-slate-500">
          Add a few expenses first so there's data to analyze.
        </p>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive-light px-3.5 py-3 text-sm text-destructive dark:bg-destructive/10">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-4 whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-ink/80 dark:border-border-dark dark:bg-white/5 dark:text-slate-300">
          {result}
        </div>
      )}
    </div>
  );
}
