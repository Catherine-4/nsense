# AI Prompts — ExpenseFlow Analysis

Five prompts used to analyze `sample-expenses.csv` with an AI assistant (ChatGPT/GPT-4). Each prompt is structured, references the actual CSV schema (`Date, Description, Category, Amount`), and asks for a specific, checkable output — not a vague "analyze my expenses."

---

## 1. Spending Category Analysis

### Purpose
Identify which categories dominate spending and by how much, so the user knows where their money is actually going.

### Prompt
```
You are a personal finance analyst. I will give you a CSV of expenses with
columns Date, Description, Category, Amount (in UGX).

Task:
1. Group all transactions by Category and compute the total and percentage
   of overall spending for each category.
2. Rank categories from highest to lowest total.
3. Identify the single category that accounts for more than 40% of total
   spending, if any, and flag it as a concentration risk.
4. Return the result as a markdown table with columns: Category, Total (UGX),
   Percentage of Total.

Here is the CSV data:
<paste CSV contents>
```

### Expected Insight
A ranked table showing that Rent is the largest single category (roughly
half of all spending), with a flag that fixed housing cost is a
concentration risk worth budgeting around.

---

## 2. Spending Trends Over Time

### Purpose
Detect whether spending is rising, falling, or stable month over month, and surface any specific month that stands out.

### Prompt
```
You are a personal finance analyst reviewing monthly spending trends.

Task:
1. Group the transactions by calendar month (YYYY-MM) and sum Amount per
   month.
2. Describe the month-over-month trend in plain language (increasing,
   decreasing, or fluctuating) and give the percentage change between the
   first and last month in the dataset.
3. Identify the single highest-spending month and the single
   lowest-spending month, with their totals.
4. Suggest one plausible, data-grounded reason for the highest-spending
   month based on the transaction descriptions in that month — do not
   speculate beyond what's in the data.

Here is the CSV data:
<paste CSV contents>
```

### Expected Insight
A month-by-month total showing spending peaked in a specific month (driven
by an identifiable one-off transaction, such as a repair or trip), with the
lowest month explained by fewer discretionary purchases.

---

## 3. Unusual Expense Detection

### Purpose
Flag transactions that are statistical outliers compared to the user's typical spending, so they can double-check for errors or one-off events.

### Prompt
```
You are a fraud/anomaly-detection assistant for personal expenses.

Task:
1. Compute the mean and standard deviation of Amount, excluding Rent
   (since it's a fixed recurring cost and would skew the distribution).
2. Flag any non-Rent transaction where Amount is more than 2 standard
   deviations above the mean.
3. For each flagged transaction, output Date, Description, Category,
   Amount, and a one-sentence explanation of why it's unusual relative to
   that category's typical spending.
4. Do not flag recurring fixed costs (e.g. rent, subscriptions) even if
   large — only flag irregular, one-off amounts.

Here is the CSV data:
<paste CSV contents>
```

### Expected Insight
A short list of true outliers — for example a laptop repair, an emergency
car repair, and a weekend trip — each roughly 3–5x larger than the user's
typical transaction in that category, worth a manual review.

---

## 4. Savings Opportunities

### Purpose
Turn the category and trend analysis into concrete, actionable suggestions for where the user could realistically cut back.

### Prompt
```
You are a budgeting coach. Using the category totals and monthly trend
already computed from this expense data, suggest savings opportunities.

Task:
1. Identify the top 3 discretionary (non-essential) categories by total
   spend. Treat Rent and Utilities as non-discretionary; exclude them.
2. For each of the 3 discretionary categories, estimate a realistic 10–15%
   reduction target in UGX and explain one specific, practical behavior
   change that could achieve it (e.g. batching transport trips, capping
   entertainment outings per month).
3. Sum the total potential monthly savings across all 3 suggestions.
4. Keep suggestions realistic for a Uganda-based young professional —
   do not suggest generic advice like "cook at home more" without tying it
   to the actual categories present in the data.

Here is the CSV data:
<paste CSV contents>
```

### Expected Insight
Three targeted suggestions (e.g. trimming Shopping, Entertainment, and
Transport spend) with a combined estimated monthly savings figure in UGX,
grounded in the categories that actually appear in the data.

---

## 5. Overall Financial Behavior Summary

### Purpose
Produce a short narrative summary of the user's spending personality — useful as a one-paragraph takeaway rather than a table of numbers.

### Prompt
```
You are a personal finance advisor writing a short client summary.

Task:
1. In no more than 150 words, summarize this person's spending behavior:
   their spending consistency, their most and least disciplined categories,
   and whether their spending is trending up or down.
2. Base every claim strictly on the totals, categories, and trend already
   computed from this dataset — do not invent numbers or habits not
   supported by the data.
3. End with one single most-important recommendation, phrased as a direct,
   actionable next step.

Here is the CSV data:
<paste CSV contents>
```

### Expected Insight
A concise narrative describing the user as having stable fixed costs
(rent) with moderate, somewhat lumpy discretionary spending driven by
occasional large one-off purchases, closing with one clear action such as
"set a monthly cap on Shopping and Entertainment combined."
