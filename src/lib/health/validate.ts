import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const optNum = (min: number, max: number) => z.number().min(min).max(max).nullish();
const source = z.enum(["manual", "device_estimate", "ai_estimate", "clinician", "import"]);

export const profileInput = z.object({
  displayName: z.string().max(80).nullish(),
  dateOfBirth: date.nullish(),
  sex: z.enum(["female", "male", "other", "unspecified"]).default("unspecified"),
  heightCm: optNum(50, 260),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).nullish(),
  goal: z.string().max(280).nullish(),
  timezone: z.string().max(64).default("UTC"),
  unitSystem: z.enum(["metric", "imperial"]).default("metric"),
  calorieTargetKcal: z.number().int().min(800).max(6000).nullish(),
  waterTargetMl: z.number().int().min(500).max(10000).nullish(),
  stepsTarget: z.number().int().min(0).max(100000).nullish(),
  sleepTargetMin: z.number().int().min(180).max(840).nullish(),
  acceptDisclaimer: z.boolean().optional(),
});

export const bodyInput = z.object({
  measuredDate: date,
  weightKg: optNum(20, 500),
  bodyFatPct: optNum(2, 75),
  visceralFat: optNum(1, 60),
  subcutaneousFatPct: optNum(1, 70),
  skeletalMusclePct: optNum(5, 80),
  bodyBalance: z.string().max(120).nullish(),
  totalBodyWaterPct: optNum(20, 80),
  bodyProteinPct: optNum(2, 40),
  boneMassKg: optNum(0.5, 8),
  metabolicAge: z.number().int().min(5).max(120).nullish(),
  bmrKcal: z.number().int().min(500).max(5000).nullish(),
  source: source.default("manual"),
  verified: z.boolean().default(false),
  notes: z.string().max(500).nullish(),
}).refine(
  (v) => [v.weightKg, v.bodyFatPct, v.visceralFat, v.subcutaneousFatPct, v.skeletalMusclePct, v.totalBodyWaterPct,
    v.bodyProteinPct, v.boneMassKg, v.metabolicAge, v.bmrKcal, v.bodyBalance].some((x) => x != null && x !== ""),
  { message: "Enter at least one measurement" },
);

export const mealItemInput = z.object({
  name: z.string().min(1).max(120),
  quantity: z.number().positive().max(100000).nullish(),
  unit: z.string().max(20).nullish(),
  kcal: optNum(0, 10000),
  proteinG: optNum(0, 1000),
  carbsG: optNum(0, 1500),
  fatG: optNum(0, 1000),
  fiberG: optNum(0, 500),
  source: source.default("manual"),
  verified: z.boolean().default(false),
});
export const mealInput = z.object({
  eatenDate: date,
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack", "beverage"]),
  name: z.string().max(120).nullish(),
  notes: z.string().max(500).nullish(),
  items: z.array(mealItemInput).min(1).max(40),
});
export const waterInput = z.object({ loggedDate: date, amountMl: z.number().int().min(1).max(5000) });
export const activityInput = z.object({
  activityDate: date,
  steps: z.number().int().min(0).max(200000).nullish(),
  caloriesBurnedKcal: z.number().int().min(0).max(20000).nullish(),
  source: source.default("manual"),
}).refine((v) => v.steps != null || v.caloriesBurnedKcal != null, { message: "Enter steps or calories burned" });
export const exerciseInput = z.object({
  sessionDate: date,
  exerciseType: z.string().min(1).max(60),
  durationMin: z.number().int().min(1).max(1440),
  intensity: z.enum(["low", "moderate", "high"]).nullish(),
  caloriesBurnedKcal: z.number().int().min(0).max(10000).nullish(),
  source: source.default("manual"),
  notes: z.string().max(500).nullish(),
});
export const sleepInput = z.object({
  sleepDate: date,
  bedtime: z.string().datetime({ offset: true }).nullish(),
  wakeTime: z.string().datetime({ offset: true }).nullish(),
  durationMin: z.number().int().min(15).max(1200).nullish(),
  quality: z.number().int().min(1).max(5).nullish(),
  source: source.default("manual"),
  notes: z.string().max(500).nullish(),
});
export const conditionInput = z.object({
  name: z.string().min(1).max(120),
  status: z.enum(["active", "managed", "resolved"]).default("active"),
  onsetDate: date.nullish(),
  notes: z.string().max(1000).nullish(),
});
export const medicationInput = z.object({
  name: z.string().min(1).max(120),
  dose: z.string().max(60).nullish(),
  frequency: z.string().max(80).nullish(),
  startDate: date.nullish(),
  endDate: date.nullish(),
  active: z.boolean().default(true),
  notes: z.string().max(500).nullish(),
});
export const coachInput = z.object({ message: z.string().min(1).max(2000), conversationId: z.string().uuid().optional() });

/** Soft bounds: valid but unusual, UI should ask the user to confirm. */
export function softWarnings(v: { weightKg?: number | null; bodyFatPct?: number | null; visceralFat?: number | null }): string[] {
  const w: string[] = [];
  if (v.weightKg != null && (v.weightKg < 35 || v.weightKg > 250)) w.push("Weight is outside the usual adult range. Check the number and unit.");
  if (v.bodyFatPct != null && (v.bodyFatPct < 5 || v.bodyFatPct > 60)) w.push("Body fat is outside the usual range for scale estimates.");
  if (v.visceralFat != null && v.visceralFat > 30) w.push("Visceral fat rating is above the range most scales report.");
  return w;
}
