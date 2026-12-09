import type { ActivityLevel, MealEntry, Sex } from "./types";

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** BMI = kg / m^2. Returns null unless both inputs are positive finite numbers. */
export function bmi(weightKg?: number | null, heightCm?: number | null): number | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const m = heightCm / 100;
  return round(weightKg / (m * m), 1);
}

export type BmiCategory = "underweight" | "healthy_range" | "overweight" | "obesity_range";
/** WHO adult screening ranges. A screening ratio, not a diagnosis. Not valid for under 18. */
export function bmiCategory(value: number): BmiCategory {
  if (value < 18.5) return "underweight";
  if (value < 25) return "healthy_range";
  if (value < 30) return "overweight";
  return "obesity_range";
}

export function ageYears(dateOfBirth?: string | null, today: Date = new Date()): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(`${dateOfBirth}T00:00:00Z`);
  if (Number.isNaN(dob.getTime())) return null;
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const m = today.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age >= 0 ? age : null;
}

/**
 * Mifflin-St Jeor resting energy estimate (kcal/day). An estimate, not a measurement.
 * Sex "other" or "unspecified" returns null rather than guessing a constant.
 */
export function bmrMifflin(p: { weightKg?: number | null; heightCm?: number | null; age?: number | null; sex: Sex }): number | null {
  const { weightKg, heightCm, age, sex } = p;
  if (!weightKg || !heightCm || age == null) return null;
  if (sex !== "male" && sex !== "female") return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(base + (sex === "male" ? 5 : -161));
}

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9,
};
export function tdeeEstimate(bmr: number | null, level?: ActivityLevel | null): number | null {
  if (bmr == null || !level) return null;
  return Math.round(bmr * ACTIVITY_FACTOR[level]);
}

export interface Macros { kcal: number; proteinG: number; carbsG: number; fatG: number; fiberG: number }
export const emptyMacros = (): Macros => ({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 });

/** Sum item values. Items with missing numbers contribute 0 and are counted in `incompleteItems`. */
export function sumMeals(meals: MealEntry[]): Macros & { incompleteItems: number } {
  const t = { ...emptyMacros(), incompleteItems: 0 };
  for (const meal of meals) {
    for (const i of meal.items) {
      if (i.kcal == null) t.incompleteItems += 1;
      t.kcal += i.kcal ?? 0;
      t.proteinG += i.proteinG ?? 0;
      t.carbsG += i.carbsG ?? 0;
      t.fatG += i.fatG ?? 0;
      t.fiberG += i.fiberG ?? 0;
    }
  }
  return {
    kcal: round(t.kcal), proteinG: round(t.proteinG), carbsG: round(t.carbsG),
    fatG: round(t.fatG), fiberG: round(t.fiberG), incompleteItems: t.incompleteItems,
  };
}

/** Energy share of macros using 4/4/9 kcal per gram. Returns null when there is nothing to compute. */
export function macroSplit(m: Macros): { proteinPct: number; carbsPct: number; fatPct: number } | null {
  const total = m.proteinG * 4 + m.carbsG * 4 + m.fatG * 9;
  if (total <= 0) return null;
  return {
    proteinPct: Math.round((m.proteinG * 4 / total) * 100),
    carbsPct: Math.round((m.carbsG * 4 / total) * 100),
    fatPct: Math.round((m.fatG * 9 / total) * 100),
  };
}

/** Sleep duration in minutes between two ISO timestamps, wake after bedtime. Null if invalid. */
export function sleepDurationMin(bedtime?: string | null, wake?: string | null): number | null {
  if (!bedtime || !wake) return null;
  const a = Date.parse(bedtime), b = Date.parse(wake);
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return null;
  return Math.round((b - a) / 60000);
}

export const kgToLb = (kg: number) => round(kg * 2.2046226218, 1);
export const lbToKg = (lb: number) => round(lb / 2.2046226218, 1);
export const cmToFtIn = (cm: number) => { const t = cm / 2.54; return { ft: Math.floor(t / 12), in: round(t % 12, 1) }; };
export const mlToOz = (ml: number) => round(ml / 29.5735, 1);
