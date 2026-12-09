import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLocalRepo } from "@/lib/data/local";

let dir: string;
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), "hc-")); process.env.LOCAL_DATA_DIR = dir; });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); delete process.env.LOCAL_DATA_DIR; (process.env as any).NODE_ENV = "test"; });

describe("local repo", () => {
  it("starts empty: no fabricated health data", async () => {
    const r = createLocalRepo();
    expect(await r.getProfile()).toBeNull();
    expect(await r.listBody("2000-01-01", "2100-01-01")).toEqual([]);
    expect(await r.listMeals("2000-01-01", "2100-01-01")).toEqual([]);
  });
  it("is refused in production", () => { (process.env as any).NODE_ENV = "production"; expect(() => createLocalRepo()).toThrow(/production/); });
  it("body upsert merges metrics on the same day instead of erasing them", async () => {
    const r = createLocalRepo();
    await r.upsertBody({ measuredDate: "2026-01-01", weightKg: 70, source: "manual", verified: false });
    await r.upsertBody({ measuredDate: "2026-01-01", bodyFatPct: 20, source: "device_estimate", verified: false });
    const rows = await r.listBody("2026-01-01", "2026-01-01");
    expect(rows).toHaveLength(1); expect(rows[0]).toMatchObject({ weightKg: 70, bodyFatPct: 20 });
  });
  it("meals keep their items and range filter works", async () => {
    const r = createLocalRepo();
    await r.createMeal({ eatenDate: "2026-01-02", mealType: "lunch", items: [{ name: "Rice", kcal: 200, source: "manual", verified: false }] });
    expect(await r.listMeals("2026-01-01", "2026-01-01")).toHaveLength(0);
    const m = await r.listMeals("2026-01-02", "2026-01-02");
    expect(m[0]!.items[0]!.name).toBe("Rice");
  });
  it("sleep duration is computed from times", async () => {
    const r = createLocalRepo();
    const s = await r.upsertSleep({ sleepDate: "2026-01-02", bedtime: "2026-01-01T23:00:00Z", wakeTime: "2026-01-02T07:00:00Z", source: "manual" });
    expect(s.durationMin).toBe(480);
  });
  it("disclaimer acceptance is timestamped once and kept", async () => {
    const r = createLocalRepo();
    const a = await r.upsertProfile({ sex: "female", timezone: "UTC", unitSystem: "metric", acceptDisclaimer: true });
    const b = await r.upsertProfile({ sex: "female", timezone: "UTC", unitSystem: "metric", heightCm: 165 });
    expect(a.disclaimerAcceptedAt).toBeTruthy(); expect(b.disclaimerAcceptedAt).toBe(a.disclaimerAcceptedAt);
  });
  it("document bytes round trip and delete removes them", async () => {
    const r = createLocalRepo();
    const d = await r.addDocument({ title: "Lab", docType: "lab_report", mimeType: "application/pdf" }, new Uint8Array([1, 2, 3]));
    expect(Array.from((await r.getDocumentBytes(d.id))!.bytes)).toEqual([1, 2, 3]);
    await r.deleteDocument(d.id);
    expect(await r.getDocumentBytes(d.id)).toBeNull();
  });
  it("export includes data and delete-all wipes it", async () => {
    const r = createLocalRepo();
    await r.addWater({ loggedDate: "2026-01-01", amountMl: 300 });
    expect((await r.exportAll()).water).toHaveLength(1);
    await r.deleteAllData();
    expect(await r.listWater("2000-01-01", "2100-01-01")).toEqual([]);
  });
});
