# ExpenseFlow

A polished, local-first personal expense tracker built for the Ensibuuko
Software Engineer / AI & Data Engineer Graduate Trainee take-home
assignment.

## 1. Project Overview

ExpenseFlow lets you add, search, filter, and analyze personal expenses,
entirely in the browser — no backend, no database, no sign-up. Every
expense is stored in `localStorage`, so your data persists across page
refreshes but never leaves your device. It includes a dashboard, a full
expenses table, an analytics page with charts, CSV export, and dark mode.

## 2. Assignment Requirements

| Requirement | Where it's implemented |
|---|---|
| Add expenses | `components/ExpenseForm.tsx`, used on Dashboard + Expenses page |
| Expense categories | `types/expense.ts` (`CATEGORIES`), used throughout |
| Search expenses | `app/expenses/page.tsx` (search box + category filter) |
| Display total spending | `components/DashboardCards.tsx` |
| localStorage only | `lib/storage.ts` — the only file that touches `localStorage` |
| Export as CSV | `lib/csv.ts`, triggered from `app/expenses/page.tsx` |
| Charts (nice-to-have) | `components/Charts.tsx`, used on `app/analytics/page.tsx` |
| Dark mode (nice-to-have) | `components/ThemeProvider.tsx` (`next-themes`) + toggle in `Header.tsx` |
| AI prompt engineering | `ai-analysis/` — sample CSV, 5 prompts, 5 insights |

Authentication (the third nice-to-have) was intentionally left out — see
**Trade-offs** below for why.

## 3. Features

- Add, edit, and delete expenses with validated form input
- Search by description or category, plus one-tap category filters
- Sortable table (by date or amount)
- Dashboard with total spend, this-month spend, transaction count, and
  largest expense
- Analytics page: spending-by-category donut, monthly bar chart, spending
  trend line chart, plus summary stats
- CSV export of the currently filtered expense list
- Light/dark mode
- Fully responsive: collapsible drawer nav on mobile, stacking cards,
  resizing charts, horizontally-scrollable table on small screens
- Empty, loading, and error states throughout; toast notifications for
  every add/edit/delete/export action
- Delete requires confirmation — no accidental data loss
- **Live AI Insights** on the Analytics page — pick one of five analysis
  types and get a real, freshly-generated response from OpenAI, based on
  whatever expenses are currently in your tracker (see section 9 below)

## 4. Tech Stack

| Tool | Why |
|---|---|
| Next.js (App Router) + TypeScript | Modern React framework, file-based routing, type safety throughout |
| Tailwind CSS | Fast, consistent styling without a separate CSS abstraction layer |
| React Hook Form + Zod | Lightweight, type-safe form validation for the expense form |
| Recharts | Declarative charts that compose well with React state |
| date-fns | Small, tree-shakeable date formatting/parsing |
| Sonner | Minimal toast notifications for success/error feedback |
| next-themes | Handles dark mode + `localStorage` theme persistence + SSR hydration safely |
| Framer Motion | Used sparingly — just a subtle entrance animation on dashboard cards |
| Lucide React | Icon set used throughout the UI |

No backend, database, or ORM — the assignment specifically calls for
localStorage-only persistence.

## 5. Architecture

```
app/            Page-level UI and routes (Dashboard, Expenses, Analytics)
app/api/        One serverless route: /api/insights (calls OpenAI server-side)
components/     Reusable UI (Sidebar, Header, forms, tables, charts, AI panel)
lib/            Core application logic — storage.ts (all localStorage
                access), csv.ts (export), utils.ts (formatting helpers),
                ai-prompts.ts (the 5 prompt templates, shared by the docs
                and the live feature)
types/          Single source of truth for the Expense type + categories
ai-analysis/    AI assignment deliverables (sample data, prompts, insights)
```

A few small files exist beyond the original brief, each justified by a real
constraint rather than convenience:

- `components/ThemeProvider.tsx` — a thin client-component wrapper around
  `next-themes`. Required because `app/layout.tsx` exports `metadata`,
  which only works in a server component, so the `"use client"` boundary
  for theming has to live in its own file.
- `tailwind.config.ts` — Tailwind's config file, needed to define the
  color tokens (primary blue, success green, warning amber, destructive
  red) used consistently across every component.
- `app/api/insights/route.ts` + `lib/ai-prompts.ts` — the live AI Insights
  feature (see section 9). This is a single serverless function, not a
  backend service: it holds no state and exists only so the OpenAI API key
  never reaches the browser. Everything the user sees is still driven by
  `localStorage`.

Every other piece of logic lives exactly where the brief specifies:
localStorage reads/writes only happen in `lib/storage.ts`; CSV generation
only happens in `lib/csv.ts`; components call these functions rather than
touching `localStorage` or building CSV strings themselves.

## 6. Setup

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`. Core expense tracking works immediately
with no setup.

**To use the live AI Insights panel** (Analytics page), copy the example
env file and add an API key. **Groq is the recommended option** — it's
genuinely free, needs no credit card, and is a drop-in replacement for
OpenAI's API:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local`:
1. Sign up at [console.groq.com](https://console.groq.com) (free, no card)
2. Create an API key
3. Paste it into `AI_API_KEY` — the Groq `AI_BASE_URL` and `AI_MODEL` are
   already filled in for you

Restart `npm run dev` after adding the key. `.env.local.example` also has
commented-out options for OpenAI or OpenRouter if you'd rather use those
instead. Without any key set, the rest of the app works normally — the AI
Insights panel just shows a clear message telling you to add one.

To build for production:

```bash
npm run build
npm run start
```

## 7. Storage

ExpenseFlow uses **browser `localStorage` only**, by design — the
assignment requires local-only persistence with no backend. All access is
centralized in `lib/storage.ts`:

- `getExpenses()` reads and validates stored data, returning `[]` if the
  key is missing, empty, or contains malformed JSON (so a corrupted value
  can never crash the app)
- `addExpense()`, `updateExpense()`, `deleteExpense()` all read the current
  list, apply the change, and write the full list back
- Every page loads its expenses in a `useEffect` after mount (not during
  render) specifically to avoid Next.js server/client hydration mismatches,
  since `localStorage` doesn't exist on the server

## 8. Trade-offs

- **No backend / no database:** required by the assignment; all data is
  local to the browser it was entered in (won't sync across devices).
- **No server-side authentication:** with no backend, "auth" would only be
  a cosmetic local-only gate with no real security value, so it was left
  out in favor of the required core features and the nice-to-haves that
  add genuine value (charts, dark mode).
- **Simple architecture over layered abstraction:** no `services/`,
  `repositories/`, or `providers/` folders. For an app this size, that
  would add indirection without adding clarity — every file's
  responsibility should be guessable from its name and location.
- **Client-side analytics:** all chart math (category totals, monthly
  totals, trend) is computed in the Analytics page component itself at
  render time. For a dataset that lives entirely in `localStorage`, a
  separate computation layer isn't justified.

## 9. AI Analysis

There are two parts to the AI portion of this assignment: the required
static documentation, and a live feature built on top of it.

### Static deliverable — `ai-analysis/`

- **`sample-expenses.csv`** — 71 realistic transactions (Feb–Aug 2026,
  Ugandan context, UGX amounts) across all 9 categories, including a few
  deliberate outliers (an emergency car repair, a laptop repair, a Jinja
  weekend trip) to make the "unusual expense" prompt meaningful.
- **`ai-prompts.md`** — five structured, specific prompts (category
  analysis, monthly trends, unusual-expense detection, savings
  opportunities, overall behavior summary), each with its purpose and
  expected output format spelled out.
- **`ai-insights.md`** — five insights derived from running those prompts
  against the sample CSV, with every number cross-checked against the raw
  data, plus an explanation of the AI tool used and why the specific
  prompt structure mattered.

### Live feature — AI Insights panel (Analytics page)

The same five prompts also power a real, working feature in the app
itself, not just a documentation exercise:

1. `lib/ai-prompts.ts` holds the five prompt templates (the same ones
   described in `ai-prompts.md`)
2. `components/AIInsights.tsx` lets the user pick one, then sends the
   **current localStorage expenses** — converted to CSV via the existing
   `expensesToCsv()` from `lib/csv.ts` — to `/api/insights`
3. `app/api/insights/route.ts` is a small serverless function that adds
   the API key (kept server-side, never exposed to the browser) and calls
   an OpenAI-compatible chat completions endpoint — by default this points
   at **Groq**, a genuinely free provider with no credit card required, but
   works unchanged with OpenAI, OpenRouter, or anything else with the same
   API shape by editing three env vars (see `.env.local.example`)
4. The result is rendered directly in the UI — this is a genuine,
   freshly-generated analysis of whatever's actually in the tracker, not a
   canned example

This means the CTO can add a real expense in front of you, click
**Generate insight**, and see the AI respond to that exact data live.

If `AI_API_KEY` isn't set, the panel shows a clear inline message rather
than failing silently — the rest of the app is unaffected.

## 10. Future Improvements

- Backend persistence (e.g. a small API + database) so data syncs across
  devices
- User accounts with real authentication
- Cloud sync / backup and restore
- Budget alerts (e.g. notify when a category exceeds a monthly cap)
- Recurring expense templates (rent, subscriptions) that auto-generate
  each month
- Deeper AI analysis — e.g. a live "ask a question about your spending"
  feature powered by an LLM reading the current `localStorage` data
