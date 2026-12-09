import { addDays, endOfMonth, startOfMonth, startOfWeek } from "../health/dates";
import { summarizeDays, summarizePeriod } from "../health/aggregate";
import { wellnessScore } from "../health/wellness";
import { askCoach } from "../ai/coach";
import type { CoachProvider } from "../ai/provider";
import type { Repo, StoredReport } from "../data/repo";
import { loadHealthData } from "./load";

export function periodRange(period: "daily" | "weekly" | "monthly", date: string): { from: string; to: string } {
  if (period === "daily") return { from: date, to: date };
  if (period === "weekly") { const s = startOfWeek(date); return { from: s, to: addDays(s, 6) }; }
  return { from: startOfMonth(date), to: endOfMonth(date) };
}

/**
 * Metrics are deterministic aggregates. A narrative is generated ONLY when a real AI provider is configured,
 * through the same safety pipeline as the coach. We do not present mock text as analysis.
 */
export async function generateReport(repo: Repo, period: "daily" | "weekly" | "monthly", date: string, provider: CoachProvider): Promise<StoredReport> {
  const { from, to } = periodRange(period, date);
  const data = await loadHealthData(repo, from, to);
  const rows = summarizeDays(data, from, to);
  const summary = summarizePeriod(rows);
  const wellness = wellnessScore(rows, data.profile);
  let narrative: string | null = null;
  let usedProvider: string | null = null;
  if (provider.name !== "mock") {
    const r = await askCoach(`Summarize my ${period} health data from ${from} to ${to}. Only describe what is logged, list gaps.`, data, to, provider);
    if (r.modelCalled) { narrative = r.reply; usedProvider = r.provider; }
  }
  return repo.saveReport({ period, periodStart: from, periodEnd: to, metrics: { summary, wellness, days: rows }, dataGaps: summary.gaps, narrative, provider: usedProvider });
}
