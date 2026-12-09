import type { DaySummary } from "./aggregate";
import type { Profile } from "./types";

export interface WellnessComponent { key: string; label: string; score: number; weight: number; detail: string }
export interface WellnessScore {
  score: number | null;
  components: WellnessComponent[];
  missing: string[];
  note: string;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

/**
 * Deterministic wellness score from logged days. A habit and consistency indicator, NOT a medical measure.
 * A component is only included when both the data and the user's own target exist. Needs 2+ components.
 * Each component averages its per-day score over days that have data.
 * Callers must pass COMPLETED days only; a partial current day would be scored against a full-day target.
 */
export function wellnessScore(rows: DaySummary[], profile: Profile | null): WellnessScore {
  const components: WellnessComponent[] = [];
  const missing: string[] = [];
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

  const water = rows.filter((r) => r.waterMl != null);
  if (profile?.waterTargetMl && water.length) {
    const s = mean(water.map((r) => clamp(((r.waterMl as number) / profile.waterTargetMl!) * 100)));
    components.push({ key: "hydration", label: "Hydration", score: Math.round(s), weight: 0.2, detail: `${water.length} logged days vs your water target` });
  } else missing.push(profile?.waterTargetMl ? "hydration logs" : "water target");

  const steps = rows.filter((r) => r.steps != null);
  if (profile?.stepsTarget && steps.length) {
    const s = mean(steps.map((r) => clamp(((r.steps as number) / profile.stepsTarget!) * 100)));
    components.push({ key: "steps", label: "Movement", score: Math.round(s), weight: 0.25, detail: `${steps.length} logged days vs your step target` });
  } else missing.push(profile?.stepsTarget ? "step logs" : "step target");

  const sleep = rows.filter((r) => r.sleepMin != null);
  if (profile?.sleepTargetMin && sleep.length) {
    // Penalize both short and long sleep symmetrically relative to the user's own target.
    const s = mean(sleep.map((r) => clamp(100 - (Math.abs((r.sleepMin as number) - profile.sleepTargetMin!) / profile.sleepTargetMin!) * 200)));
    components.push({ key: "sleep", label: "Sleep", score: Math.round(s), weight: 0.3, detail: `${sleep.length} logged nights vs your sleep target` });
  } else missing.push(profile?.sleepTargetMin ? "sleep logs" : "sleep target");

  const nutri = rows.filter((r) => r.nutrition && r.nutrition.kcal > 0);
  if (profile?.calorieTargetKcal && nutri.length) {
    // Full marks within 10 percent of the user's own target, linear decline to 0 at 50 percent away.
    const s = mean(nutri.map((r) => {
      const dev = Math.abs((r.nutrition!.kcal - profile.calorieTargetKcal!) / profile.calorieTargetKcal!);
      return dev <= 0.1 ? 100 : clamp(100 - ((dev - 0.1) / 0.4) * 100);
    }));
    components.push({ key: "nutrition", label: "Nutrition consistency", score: Math.round(s), weight: 0.25, detail: `${nutri.length} logged days vs your calorie target` });
  } else missing.push(profile?.calorieTargetKcal ? "meal logs" : "calorie target");

  if (components.length < 2) {
    return { score: null, components, missing, note: "Not enough data yet. Log at least two areas that have targets set." };
  }
  const totalW = components.reduce((t, c) => t + c.weight, 0);
  const score = Math.round(components.reduce((t, c) => t + c.score * c.weight, 0) / totalW);
  return { score, components, missing, note: "A consistency score from your own logs and targets. It is not a medical measure." };
}
