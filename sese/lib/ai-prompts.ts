// The five structured prompts from ai-analysis/ai-prompts.md, reused here so
// the live "AI Insights" feature on the Analytics page asks the model the
// exact same questions the assignment's static documentation is built on.
// The CSV data itself is appended to `instructions` at request time in the
// API route — it's never hardcoded here.

export interface InsightPrompt {
  id: string;
  label: string;
  purpose: string;
  instructions: string;
}

export const INSIGHT_PROMPTS: InsightPrompt[] = [
  {
    id: "category",
    label: "Category breakdown",
    purpose: "Which categories dominate spending, and by how much.",
    instructions: `You are a personal finance analyst. You will be given a CSV of expenses with columns Date, Description, Category, Amount (in UGX).

Task:
1. Group all transactions by Category and compute the total and percentage of overall spending for each category.
2. Rank categories from highest to lowest total.
3. Identify the single category that accounts for more than 40% of total spending, if any, and flag it as a concentration risk.
4. Present the ranked totals and percentages clearly in plain prose (short paragraphs, no markdown tables or headers).`,
  },
  {
    id: "trends",
    label: "Monthly trends",
    purpose: "Whether spending is rising, falling, or stable month over month.",
    instructions: `You are a personal finance analyst reviewing monthly spending trends. You will be given a CSV of expenses with columns Date, Description, Category, Amount (in UGX).

Task:
1. Group the transactions by calendar month and sum Amount per month.
2. Describe the month-over-month trend in plain language (increasing, decreasing, or fluctuating) and give the percentage change between the first and last month in the dataset.
3. Identify the single highest-spending month and the single lowest-spending month, with their totals.
4. Suggest one plausible, data-grounded reason for the highest-spending month based on the transaction descriptions in that month — do not speculate beyond what's in the data.`,
  },
  {
    id: "unusual",
    label: "Unusual expenses",
    purpose: "Transactions that are statistical outliers worth double-checking.",
    instructions: `You are a fraud/anomaly-detection assistant for personal expenses. You will be given a CSV of expenses with columns Date, Description, Category, Amount (in UGX).

Task:
1. Compute the mean of Amount, excluding Rent (since it's a fixed recurring cost and would skew the distribution).
2. Flag any non-Rent transaction that is unusually large relative to that mean and relative to typical amounts in its own category.
3. For each flagged transaction, state its Date, Description, Category, Amount, and a one-sentence explanation of why it's unusual.
4. Do not flag recurring fixed costs (rent, subscriptions) even if large — only flag irregular, one-off amounts.`,
  },
  {
    id: "savings",
    label: "Savings opportunities",
    purpose: "Concrete, realistic places to cut back.",
    instructions: `You are a budgeting coach. You will be given a CSV of expenses with columns Date, Description, Category, Amount (in UGX).

Task:
1. Identify the top 3 discretionary (non-essential) categories by total spend. Treat Rent and Utilities as non-discretionary; exclude them.
2. For each of the 3 discretionary categories, estimate a realistic 10-15% reduction target in UGX and explain one specific, practical behavior change that could achieve it.
3. State the total potential monthly savings across all 3 suggestions.
4. Keep suggestions realistic and specific to the categories actually present in the data — avoid generic advice not tied to this person's real spending.`,
  },
  {
    id: "summary",
    label: "Overall summary",
    purpose: "A short narrative read on this person's spending behavior.",
    instructions: `You are a personal finance advisor writing a short client summary. You will be given a CSV of expenses with columns Date, Description, Category, Amount (in UGX).

Task:
1. In no more than 150 words, summarize this person's spending behavior: their spending consistency, their most and least disciplined categories, and whether their spending is trending up or down.
2. Base every claim strictly on the totals, categories, and trend visible in this dataset — do not invent numbers or habits not supported by the data.
3. End with one single most-important recommendation, phrased as a direct, actionable next step.`,
  },
];


