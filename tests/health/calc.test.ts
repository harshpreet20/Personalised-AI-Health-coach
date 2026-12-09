import { describe, expect, it } from "vitest";
import { ageYears, bmi, bmiCategory, bmrMifflin, kgToLb, lbToKg, macroSplit, sleepDurationMin, sumMeals, tdeeEstimate } from "@/lib/health/calc";
import type { MealEntry } from "@/lib/health/types";

describe("bmi", () => {
  it("matches reference value (70 kg, 175 cm = 22.9)", () => expect(bmi(70, 175)).toBe(22.9));
  it("returns null when inputs missing or invalid", () => {
    expect(bmi(null, 175)).toBeNull();
    expect(bmi(70, undefined)).toBeNull();
    expect(bmi(0, 175)).toBeNull();
    expect(bmi(70, -1)).toBeNull();
  });
  it("categorizes at WHO boundaries", () => {
    expect(bmiCategory(18.4)).toBe("underweight");
    expect(bmiCategory(18.5)).toBe("healthy_range");
    expect(bmiCategory(24.9)).toBe("healthy_range");
    expect(bmiCategory(25)).toBe("overweight");
    expect(bmiCategory(30)).toBe("obesity_range");
  });
});

describe("bmrMifflin", () => {
  it("male 80 kg, 180 cm, 30 y = 1780 (published formula)", () => expect(bmrMifflin({ weightKg: 80, heightCm: 180, age: 30, sex: "male" })).toBe(1780));
  it("female 60 kg, 165 cm, 30 y = 1320", () => expect(bmrMifflin({ weightKg: 60, heightCm: 165, age: 30, sex: "female" })).toBe(1320));
  it("returns null rather than guessing for unspecified sex or missing data", () => {
    expect(bmrMifflin({ weightKg: 80, heightCm: 180, age: 30, sex: "unspecified" })).toBeNull();
    expect(bmrMifflin({ weightKg: 80, heightCm: 180, age: null, sex: "male" })).toBeNull();
  });
  it("tdee needs both bmr and activity level", () => {
    expect(tdeeEstimate(1780, "moderate")).toBe(2759);
    expect(tdeeEstimate(null, "moderate")).toBeNull();
    expect(tdeeEstimate(1780, null)).toBeNull();
  });
});

describe("ageYears", () => {
  const today = new Date("2026-06-15T00:00:00Z");
  it("before birthday", () => expect(ageYears("1990-06-16", today)).toBe(35));
  it("on birthday", () => expect(ageYears("1990-06-15", today)).toBe(36));
  it("invalid or missing", () => { expect(ageYears("nope", today)).toBeNull(); expect(ageYears(null, today)).toBeNull(); });
});

describe("nutrition totals", () => {
  const meals: MealEntry[] = [
    { id: "1", eatenDate: "2026-01-01", mealType: "breakfast", items: [
      { id: "a", name: "Oats", kcal: 300, proteinG: 10, carbsG: 54, fatG: 6, source: "manual", verified: false },
      { id: "b", name: "Unknown", source: "manual", verified: false },
    ] },
    { id: "2", eatenDate: "2026-01-01", mealType: "lunch", items: [{ id: "c", name: "Chicken", kcal: 250.5, proteinG: 40, carbsG: 0, fatG: 8, source: "manual", verified: false }] },
  ];
  it("sums and counts items with no calorie value", () => {
    const t = sumMeals(meals);
    expect(t.kcal).toBe(550.5);
    expect(t.proteinG).toBe(50);
    expect(t.incompleteItems).toBe(1);
  });
  it("macro split uses 4/4/9", () => {
    const s = macroSplit({ kcal: 0, proteinG: 25, carbsG: 50, fatG: 11, fiberG: 0 })!;
    expect(s.proteinPct + s.carbsPct + s.fatPct).toBeGreaterThanOrEqual(99);
    expect(macroSplit({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 })).toBeNull();
  });
});

describe("sleep and units", () => {
  it("duration across midnight", () => expect(sleepDurationMin("2026-01-01T23:00:00Z", "2026-01-02T06:30:00Z")).toBe(450));
  it("rejects wake before bed", () => expect(sleepDurationMin("2026-01-02T06:00:00Z", "2026-01-01T23:00:00Z")).toBeNull());
  it("kg lb round trip", () => { expect(kgToLb(70)).toBe(154.3); expect(lbToKg(154.3)).toBe(70); });
});
