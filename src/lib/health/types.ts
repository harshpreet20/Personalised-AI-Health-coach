export type Source = "manual" | "device_estimate" | "ai_estimate" | "clinician" | "import";
export type Sex = "female" | "male" | "other" | "unspecified";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack" | "beverage";

export interface Profile {
  id: string;
  displayName?: string | null;
  dateOfBirth?: string | null; // YYYY-MM-DD
  sex: Sex;
  heightCm?: number | null;
  activityLevel?: ActivityLevel | null;
  goal?: string | null;
  timezone: string;
  unitSystem: "metric" | "imperial";
  calorieTargetKcal?: number | null;
  waterTargetMl?: number | null;
  stepsTarget?: number | null;
  sleepTargetMin?: number | null;
  disclaimerAcceptedAt?: string | null;
}

export interface BodyMeasurement {
  id: string;
  measuredDate: string;
  weightKg?: number | null;
  bodyFatPct?: number | null;
  visceralFat?: number | null;
  subcutaneousFatPct?: number | null;
  skeletalMusclePct?: number | null;
  bodyBalance?: string | null;
  totalBodyWaterPct?: number | null;
  bodyProteinPct?: number | null;
  boneMassKg?: number | null;
  metabolicAge?: number | null;
  bmrKcal?: number | null;
  source: Source;
  verified: boolean;
  notes?: string | null;
}

export interface MealItem {
  id: string;
  name: string;
  quantity?: number | null;
  unit?: string | null;
  kcal?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  fiberG?: number | null;
  source: Source;
  verified: boolean;
}
export interface MealEntry {
  id: string;
  eatenDate: string;
  mealType: MealType;
  name?: string | null;
  notes?: string | null;
  items: MealItem[];
}
export interface WaterLog { id: string; loggedDate: string; amountMl: number }
export interface ActivityDay { id: string; activityDate: string; steps?: number | null; caloriesBurnedKcal?: number | null; source: Source }
export interface ExerciseSession { id: string; sessionDate: string; exerciseType: string; durationMin: number; intensity?: "low" | "moderate" | "high" | null; caloriesBurnedKcal?: number | null; source: Source; notes?: string | null }
export interface SleepLog { id: string; sleepDate: string; bedtime?: string | null; wakeTime?: string | null; durationMin: number; quality?: number | null; source: Source; notes?: string | null }
export interface Condition { id: string; name: string; status: "active" | "managed" | "resolved"; onsetDate?: string | null; notes?: string | null }
export interface Medication { id: string; name: string; dose?: string | null; frequency?: string | null; active: boolean; startDate?: string | null; endDate?: string | null; notes?: string | null }
