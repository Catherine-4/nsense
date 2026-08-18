// Server-side route for the live "AI Insights" feature. Runs on the Next.js
// server (not the browser), so the API key never reaches the client.
// Provider-agnostic: works with any OpenAI-compatible chat completions API
// (OpenAI itself, Groq, OpenRouter, etc.) by changing three env vars —
// see .env.local.example. Turns the current localStorage expenses into a
// CSV — same format as ai-analysis/sample-expenses.csv — and sends it with
// one of the prompts from lib/ai-prompts.ts.

import { NextRequest, NextResponse } from "next/server";
import { INSIGHT_PROMPTS } from "@/lib/ai-prompts";
import { expensesToCsv } from "@/lib/csv";
import { Expense } from "@/types/expense";

export async function POST(request: NextRequest) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "AI_API_KEY is not set. Add it to .env.local (see .env.local.example) and restart the dev server.",
      },
      { status: 500 }
    );
  }

  const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  const body = await request.json().catch(() => null);
  const promptId = body?.promptId as string | undefined;
  const expenses = body?.expenses as Expense[] | undefined;

  const template = INSIGHT_PROMPTS.find((p) => p.id === promptId);
  if (!template) {
    return NextResponse.json({ error: "Unknown prompt id." }, { status: 400 });
  }
  if (!expenses || expenses.length === 0) {
    return NextResponse.json(
      { error: "No expenses to analyze yet. Add a few expenses first." },
      { status: 400 }
    );
  }

  const csv = expensesToCsv(expenses);
  const userContent = `${template.instructions}\n\nHere is the CSV data:\n${csv}`;

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are a careful personal finance analyst. Base every claim strictly on the CSV data given — never invent numbers. Respond in plain prose, short paragraphs, no markdown headers or tables, since this is displayed directly in a UI panel.",
          },
          { role: "user", content: userContent },
        ],
        temperature: 0.3,
        max_tokens: 700,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `AI provider error (${response.status}): ${errText.slice(0, 300)}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const insight: string = data?.choices?.[0]?.message?.content?.trim() ?? "";

    if (!insight) {
      return NextResponse.json({ error: "The AI returned an empty response. Try again." }, { status: 502 });
    }

    return NextResponse.json({ insight });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach the AI provider. Check your network connection and try again." },
      { status: 502 }
    );
  }
}

