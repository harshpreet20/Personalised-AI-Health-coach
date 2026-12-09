import { describe, expect, it } from "vitest";
import { activityInput, bodyInput, mealInput, softWarnings, sleepInput, waterInput } from "@/lib/health/validate";

describe("validation", () => {
  it("body: rejects empty entry", () => expect(bodyInput.safeParse({ measuredDate: "2026-01-01" }).success).toBe(false));
  it("body: accepts one measurement and defaults to unverified manual", () => {
    const r = bodyInput.parse({ measuredDate: "2026-01-01", weightKg: 70 });
    expect(r.source).toBe("manual"); expect(r.verified).toBe(false);
  });
  it("body: hard bounds reject typos", () => {
    expect(bodyInput.safeParse({ measuredDate: "2026-01-01", weightKg: 7 }).success).toBe(false);
    expect(bodyInput.safeParse({ measuredDate: "2026-01-01", weightKg: 700 }).success).toBe(false);
    expect(bodyInput.safeParse({ measuredDate: "01/01/2026", weightKg: 70 }).success).toBe(false);
  });
  it("soft warnings fire for unusual but valid values", () => {
    expect(softWarnings({ weightKg: 30 })).toHaveLength(1);
    expect(softWarnings({ weightKg: 70, bodyFatPct: 22 })).toHaveLength(0);
  });
  it("meal requires at least one item", () => expect(mealInput.safeParse({ eatenDate: "2026-01-01", mealType: "lunch", items: [] }).success).toBe(false));
  it("water bounds", () => { expect(waterInput.safeParse({ loggedDate: "2026-01-01", amountMl: 0 }).success).toBe(false); expect(waterInput.safeParse({ loggedDate: "2026-01-01", amountMl: 250 }).success).toBe(true); });
  it("activity needs steps or calories", () => expect(activityInput.safeParse({ activityDate: "2026-01-01" }).success).toBe(false));
  it("sleep bounds", () => expect(sleepInput.safeParse({ sleepDate: "2026-01-01", durationMin: 5 }).success).toBe(false));
});
