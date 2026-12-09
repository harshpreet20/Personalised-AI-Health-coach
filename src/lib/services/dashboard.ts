import { bmi, bmiCategory, bmrMifflin, ageYears, tdeeEstimate } from "../health/calc";
import { addDays, todayStr } from "../health/dates";
import { summarizeDays, summarizePeriod } from "../health/aggregate";
import { wellnessScore } from "../health/wellness";
import type { Repo } from "../data/repo";
import { loadHealthData } from "./load";

export async function buildDashboard(repo: Repo, days = 30) {
  const profile = await repo.getProfile();
  const today = todayStr(profile?.timezone ?? "UTC");
  const from = addDays(today, -(days - 1));
  const data = await loadHealthData(repo, from, today);
  const rows = summarizeDays(data, from, today);
  const latest = [...data.body].sort((a, b) => b.measuredDate.localeCompare(a.measuredDate)).find((b) => b.weightKg != null) ?? null;
  const b = bmi(latest?.weightKg, profile?.heightCm);
  const bmr = bmrMifflin({ weightKg: latest?.weightKg, heightCm: profile?.heightCm, age: ageYears(profile?.dateOfBirth), sex: profile?.sex ?? "unspecified" });
  return {
    today, from, profile, rows,
    todaySummary: rows[rows.length - 1] ?? null,
    period: summarizePeriod(rows),
    // Completed days only: a partially logged today would look like under-eating or low activity.
    wellness: wellnessScore(rows.slice(-8, -1), profile),
    latestWeight: latest ? { kg: latest.weightKg, date: latest.measuredDate, source: latest.source, verified: latest.verified } : null,
    bmi: b != null ? { value: b, category: bmiCategory(b), note: "Screening ratio. Does not distinguish muscle from fat." } : null,
    estimates: { bmrFormulaKcal: bmr, tdeeKcal: tdeeEstimate(bmr, profile?.activityLevel), note: "Formula estimates (Mifflin-St Jeor), not measurements." },
    conditionsCount: data.conditions.filter((c) => c.status !== "resolved").length,
    medicationsCount: data.medications.filter((m) => m.active).length,
  };
}
