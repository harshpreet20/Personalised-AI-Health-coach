import { bmi, sumMeals, type Macros } from "./calc";
import { dateRange } from "./dates";
import type {
  ActivityDay, BodyMeasurement, ExerciseSession, MealEntry, Profile, SleepLog, WaterLog,
} from "./types";

export interface HealthData {
  profile: Profile | null;
  body: BodyMeasurement[];
  meals: MealEntry[];
  water: WaterLog[];
  activity: ActivityDay[];
  exercise: ExerciseSession[];
  sleep: SleepLog[];
}

export interface DaySummary {
  date: string;
  weightKg: number | null;
  bmi: number | null;
  nutrition: (Macros & { incompleteItems: number }) | null;
  waterMl: number | null;
  steps: number | null;
  caloriesBurnedKcal: number | null;
  exerciseMin: number | null;
  sleepMin: number | null;
}

const by = <T>(rows: T[], key: (r: T) => string) => {
  const m = new Map<string, T[]>();
  for (const r of rows) { const k = key(r); const a = m.get(k); if (a) a.push(r); else m.set(k, [r]); }
  return m;
};

/** One summary row per calendar day in [from, to]. Missing data stays null, never zero-filled. */
export function summarizeDays(data: HealthData, from: string, to: string): DaySummary[] {
  const body = by(data.body, (r) => r.measuredDate);
  const meals = by(data.meals, (r) => r.eatenDate);
  const water = by(data.water, (r) => r.loggedDate);
  const act = by(data.activity, (r) => r.activityDate);
  const ex = by(data.exercise, (r) => r.sessionDate);
  const sleep = by(data.sleep, (r) => r.sleepDate);
  const height = data.profile?.heightCm ?? null;

  return dateRange(from, to).map((date) => {
    const b = body.get(date)?.find((x) => x.weightKg != null) ?? null;
    const m = meals.get(date);
    const w = water.get(date);
    const a = act.get(date)?.[0];
    const e = ex.get(date);
    const s = sleep.get(date)?.[0];
    return {
      date,
      weightKg: b?.weightKg ?? null,
      bmi: bmi(b?.weightKg, height),
      nutrition: m && m.length ? sumMeals(m) : null,
      waterMl: w && w.length ? w.reduce((t, x) => t + x.amountMl, 0) : null,
      steps: a?.steps ?? null,
      caloriesBurnedKcal: a?.caloriesBurnedKcal ?? null,
      exerciseMin: e && e.length ? e.reduce((t, x) => t + x.durationMin, 0) : null,
      sleepMin: s?.durationMin ?? null,
    };
  });
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
const nn = <T>(xs: (T | null)[]): T[] => xs.filter((x): x is T => x != null);

export interface PeriodSummary {
  from: string; to: string; days: number;
  loggedDays: { weight: number; nutrition: number; water: number; steps: number; sleep: number; exercise: number };
  avg: { weightKg: number | null; kcal: number | null; proteinG: number | null; waterMl: number | null; steps: number | null; sleepMin: number | null };
  weightChangeKg: number | null;
  totalExerciseMin: number;
  gaps: string[];
}

export function summarizePeriod(rows: DaySummary[]): PeriodSummary {
  const w = nn(rows.map((r) => r.weightKg));
  const first = rows.find((r) => r.weightKg != null)?.weightKg ?? null;
  const last = [...rows].reverse().find((r) => r.weightKg != null)?.weightKg ?? null;
  const nutri = nn(rows.map((r) => r.nutrition));
  const loggedDays = {
    weight: w.length, nutrition: nutri.length, water: nn(rows.map((r) => r.waterMl)).length,
    steps: nn(rows.map((r) => r.steps)).length, sleep: nn(rows.map((r) => r.sleepMin)).length,
    exercise: nn(rows.map((r) => r.exerciseMin)).length,
  };
  const gaps: string[] = [];
  for (const [k, v] of Object.entries(loggedDays)) if (v === 0) gaps.push(`no ${k} data logged in this period`);
  const incomplete = nutri.reduce((t, n) => t + n.incompleteItems, 0);
  if (incomplete > 0) gaps.push(`${incomplete} meal items have no calorie value, totals understate intake`);
  return {
    from: rows[0]?.date ?? "", to: rows[rows.length - 1]?.date ?? "", days: rows.length, loggedDays,
    avg: {
      weightKg: avg(w), kcal: avg(nutri.map((n) => n.kcal)), proteinG: avg(nutri.map((n) => n.proteinG)),
      waterMl: avg(nn(rows.map((r) => r.waterMl))), steps: avg(nn(rows.map((r) => r.steps))),
      sleepMin: avg(nn(rows.map((r) => r.sleepMin))),
    },
    weightChangeKg: first != null && last != null && w.length >= 2 ? Math.round((last - first) * 10) / 10 : null,
    totalExerciseMin: nn(rows.map((r) => r.exerciseMin)).reduce((a, b) => a + b, 0),
    gaps,
  };
}
