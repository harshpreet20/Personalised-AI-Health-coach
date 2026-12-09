import { describe, expect, it } from "vitest";
import { summarizeDays, summarizePeriod, type HealthData } from "@/lib/health/aggregate";
import { wellnessScore } from "@/lib/health/wellness";
import type { Profile } from "@/lib/health/types";

const profile: Profile = { id: "u", sex: "male", heightCm: 180, timezone: "UTC", unitSystem: "metric", waterTargetMl: 2000, stepsTarget: 10000, sleepTargetMin: 480, calorieTargetKcal: 2000 };
const empty: HealthData = { profile, body: [], meals: [], water: [], activity: [], exercise: [], sleep: [] };

describe("aggregation", () => {
  it("never zero-fills missing days", () => {
    const rows = summarizeDays(empty, "2026-01-01", "2026-01-03");
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.waterMl === null && r.steps === null && r.weightKg === null)).toBe(true);
  });
  it("sums water per day and reports gaps", () => {
    const d: HealthData = { ...empty, water: [{ id: "1", loggedDate: "2026-01-01", amountMl: 500 }, { id: "2", loggedDate: "2026-01-01", amountMl: 250 }] };
    const rows = summarizeDays(d, "2026-01-01", "2026-01-02");
    expect(rows[0]!.waterMl).toBe(750);
    const p = summarizePeriod(rows);
    expect(p.avg.waterMl).toBe(750);
    expect(p.gaps).toContain("no steps data logged in this period");
  });
  it("computes weight change only with 2+ weigh-ins", () => {
    const one: HealthData = { ...empty, body: [{ id: "1", measuredDate: "2026-01-01", weightKg: 80, source: "manual", verified: false }] };
    expect(summarizePeriod(summarizeDays(one, "2026-01-01", "2026-01-07")).weightChangeKg).toBeNull();
    const two: HealthData = { ...one, body: [...one.body, { id: "2", measuredDate: "2026-01-05", weightKg: 79.2, source: "manual", verified: false }] };
    expect(summarizePeriod(summarizeDays(two, "2026-01-01", "2026-01-07")).weightChangeKg).toBe(-0.8);
  });
});

describe("wellness score", () => {
  it("is null with no data (no invented score)", () => {
    const s = wellnessScore(summarizeDays(empty, "2026-01-01", "2026-01-07"), profile);
    expect(s.score).toBeNull();
  });
  it("is null with only one component", () => {
    const d: HealthData = { ...empty, water: [{ id: "1", loggedDate: "2026-01-01", amountMl: 2000 }] };
    expect(wellnessScore(summarizeDays(d, "2026-01-01", "2026-01-07"), profile).score).toBeNull();
  });
  it("scores 100 when targets met and exposes components", () => {
    const d: HealthData = { ...empty,
      water: [{ id: "1", loggedDate: "2026-01-01", amountMl: 2000 }],
      activity: [{ id: "1", activityDate: "2026-01-01", steps: 12000, source: "manual" }] };
    const s = wellnessScore(summarizeDays(d, "2026-01-01", "2026-01-07"), profile);
    expect(s.score).toBe(100);
    expect(s.components.map((c) => c.key).sort()).toEqual(["hydration", "steps"]);
  });
  it("skips components whose target is not set", () => {
    const noTargets = { ...profile, waterTargetMl: null, stepsTarget: null };
    const d: HealthData = { ...empty, profile: noTargets, water: [{ id: "1", loggedDate: "2026-01-01", amountMl: 2000 }] };
    const s = wellnessScore(summarizeDays(d, "2026-01-01", "2026-01-07"), noTargets);
    expect(s.score).toBeNull(); expect(s.missing).toContain("water target");
  });
  it("sleep penalizes both short and long", () => {
    const mk = (min: number): HealthData => ({ ...empty, water: [{ id: "w", loggedDate: "2026-01-01", amountMl: 2000 }], sleep: [{ id: "s", sleepDate: "2026-01-01", durationMin: min, source: "manual" }] });
    const short = wellnessScore(summarizeDays(mk(300), "2026-01-01", "2026-01-01"), profile).components.find((c) => c.key === "sleep")!.score;
    const ok = wellnessScore(summarizeDays(mk(480), "2026-01-01", "2026-01-01"), profile).components.find((c) => c.key === "sleep")!.score;
    const long = wellnessScore(summarizeDays(mk(700), "2026-01-01", "2026-01-01"), profile).components.find((c) => c.key === "sleep")!.score;
    expect(ok).toBe(100); expect(short).toBeLessThan(100); expect(long).toBeLessThan(100);
  });
});

describe("dashboard window", () => {
  it("documents that partial days must be excluded by the caller", () => {
    // A partial day (500 kcal vs 2000 target) scores 0 for nutrition. This is why callers pass completed days only.
    const d: HealthData = { ...empty, water: [{ id: "w", loggedDate: "2026-01-01", amountMl: 2000 }], meals: [{ id: "m", eatenDate: "2026-01-01", mealType: "breakfast", items: [{ id: "i", name: "x", kcal: 500, source: "manual", verified: false }] }] };
    const n = wellnessScore(summarizeDays(d, "2026-01-01", "2026-01-01"), profile).components.find((c) => c.key === "nutrition")!;
    expect(n.score).toBe(0);
  });
});
