import { ageYears, bmi, bmiCategory } from "../health/calc";
import { addDays } from "../health/dates";
import { summarizeDays, summarizePeriod, type HealthData, type PeriodSummary } from "../health/aggregate";
import type { Condition, Medication } from "../health/types";

export interface Fact { field: string; value: string; date?: string; basis: "user_entered" | "device_estimate" | "ai_estimate" | "clinician" | "import" | "computed"; verified: boolean }
export interface CoachContext {
  today: string;
  facts: Fact[];
  period: PeriodSummary | null;
  conditions: string[];
  medications: string[];
  /** Fields the model may NOT assume. */
  missing: string[];
  /** Facts that are device or AI estimates and must be described as estimates. */
  estimateFields: string[];
}

const REQUIRED_FOR_BODY_GUIDANCE = ["height_cm", "date_of_birth", "weight_kg"] as const;

/** Builds the minimum necessary, gated context from the user's own records. Nothing is invented. */
export function buildContext(
  data: HealthData & { conditions: Condition[]; medications: Medication[] },
  today: string,
): CoachContext {
  const facts: Fact[] = [];
  const missing: string[] = [];
  const p = data.profile;

  if (p?.heightCm) facts.push({ field: "height_cm", value: String(p.heightCm), basis: "user_entered", verified: false });
  else missing.push("height_cm");
  const age = ageYears(p?.dateOfBirth);
  if (age != null) facts.push({ field: "age_years", value: String(age), basis: "computed", verified: false });
  else missing.push("date_of_birth");
  if (p?.sex && p.sex !== "unspecified") facts.push({ field: "sex", value: p.sex, basis: "user_entered", verified: false });
  if (p?.goal) facts.push({ field: "goal", value: p.goal, basis: "user_entered", verified: false });
  if (p?.calorieTargetKcal) facts.push({ field: "calorie_target_kcal", value: String(p.calorieTargetKcal), basis: "user_entered", verified: false });

  const body = [...data.body].sort((a, b) => b.measuredDate.localeCompare(a.measuredDate));
  const latestWeight = body.find((b) => b.weightKg != null);
  if (latestWeight) {
    facts.push({ field: "weight_kg", value: String(latestWeight.weightKg), date: latestWeight.measuredDate, basis: latestWeight.source === "manual" ? "user_entered" : latestWeight.source, verified: latestWeight.verified });
    const b = bmi(latestWeight.weightKg, p?.heightCm);
    if (b != null) facts.push({ field: "bmi", value: `${b} (${bmiCategory(b)}, screening ratio only)`, date: latestWeight.measuredDate, basis: "computed", verified: false });
  } else missing.push("weight_kg");

  const latestFields = { bodyFatPct: 1, visceralFat: 1, skeletalMusclePct: 1, totalBodyWaterPct: 1, bodyProteinPct: 1, boneMassKg: 1, metabolicAge: 1, bmrKcal: 1, subcutaneousFatPct: 1 } as const;
  const snake: Record<string, string> = { bodyFatPct: "body_fat_pct", visceralFat: "visceral_fat", skeletalMusclePct: "skeletal_muscle_pct", totalBodyWaterPct: "total_body_water_pct", bodyProteinPct: "body_protein_pct", boneMassKg: "bone_mass_kg", metabolicAge: "metabolic_age", bmrKcal: "bmr_kcal", subcutaneousFatPct: "subcutaneous_fat_pct" };
  const estimateFields: string[] = [];
  for (const key of Object.keys(latestFields) as (keyof typeof latestFields)[]) {
    const row = body.find((b) => b[key] != null);
    if (row) {
      const isEstimate = row.source === "device_estimate" || row.source === "ai_estimate";
      facts.push({ field: snake[key] as string, value: String(row[key]), date: row.measuredDate, basis: row.source === "manual" ? "user_entered" : row.source, verified: row.verified });
      if (isEstimate || !row.verified) estimateFields.push(snake[key] as string);
    }
  }

  const from = addDays(today, -29);
  const days = summarizeDays(data, from, today);
  const period = summarizePeriod(days);

  for (const need of REQUIRED_FOR_BODY_GUIDANCE) if (!facts.some((f) => f.field === need || (need === "date_of_birth" && f.field === "age_years")) && !missing.includes(need)) missing.push(need);

  return {
    today, facts, period,
    conditions: data.conditions.filter((c) => c.status !== "resolved").map((c) => `${c.name} (${c.status})`),
    medications: data.medications.filter((m) => m.active).map((m) => [m.name, m.dose, m.frequency].filter(Boolean).join(" ")),
    missing: [...new Set(missing)],
    estimateFields,
  };
}

export interface ContextGate { hasAnyData: boolean; present: string[]; missing: string[]; estimates: string[]; needsBodyData: boolean }

export function gateContext(ctx: CoachContext): ContextGate {
  const present = ctx.facts.map((f) => f.field);
  const logged = ctx.period ? Object.values(ctx.period.loggedDays).reduce((a, b) => a + b, 0) : 0;
  return {
    hasAnyData: present.length > 0 || logged > 0,
    present,
    missing: ctx.missing,
    estimates: ctx.estimateFields,
    needsBodyData: ctx.missing.some((m) => ["height_cm", "weight_kg", "date_of_birth"].includes(m)),
  };
}
