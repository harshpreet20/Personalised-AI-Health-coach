import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { __resetRateLimit } from "@/lib/api";
import { POST as bodyPost } from "@/app/api/body/route";
import { POST as waterPost } from "@/app/api/water/route";
import { DELETE as waterDelete } from "@/app/api/water/[id]/route";
import { PUT as profilePut } from "@/app/api/profile/route";
import { POST as coachPost } from "@/app/api/coach/route";
import { POST as docPost } from "@/app/api/documents/route";
import { DELETE as accountDelete } from "@/app/api/account/route";
import { GET as dashboardGet } from "@/app/api/dashboard/route";

let dir: string;
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), "hc-api-")); Object.assign(process.env, { LOCAL_DATA_DIR: dir, LOCAL_MODE: "1", NODE_ENV: "test" }); delete process.env.NEXT_PUBLIC_SUPABASE_URL; delete process.env.OPENAI_API_KEY; __resetRateLimit(); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

const req = (method: string, body?: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/x", { method, headers: { "content-type": "application/json", host: "localhost", ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
const seg = (id = "") => ({ params: Promise.resolve({ id }) });
const D = "2026-12-01";

describe("api routes (local adapter)", () => {
  it("rejects a cross-origin write", async () => {
    const r = await waterPost(req("POST", { loggedDate: D, amountMl: 100 }, { origin: "https://evil.example" }), seg());
    expect(r.status).toBe(403);
  });
  it("validates body input with a 400 and a clear message", async () => {
    const r = await bodyPost(req("POST", { measuredDate: D, weightKg: 8 }), seg());
    expect(r.status).toBe(400);
    expect((await r.json()).error.code).toBe("validation");
  });
  it("rejects malformed JSON and non-uuid ids", async () => {
    const bad = new Request("http://localhost/api/x", { method: "POST", body: "nope", headers: { host: "localhost" } });
    expect((await waterPost(bad, seg())).status).toBe(400);
    expect((await waterDelete(req("DELETE"), seg("../../etc/passwd"))).status).toBe(400);
  });
  it("coach is blocked until the disclaimer is accepted, then answers", async () => {
    expect((await coachPost(req("POST", { message: "hi" }), seg())).status).toBe(403);
    await profilePut(req("PUT", { sex: "male", timezone: "UTC", unitSystem: "metric", acceptDisclaimer: true }), seg());
    const r = await coachPost(req("POST", { message: "How am I doing?" }), seg());
    expect(r.status).toBe(200);
    const j = await r.json();
    expect(j.provider).toBe("mock"); expect(j.reply).toMatch(/not medical advice/i);
  });
  it("emergency message never reaches a model", async () => {
    await profilePut(req("PUT", { sex: "male", timezone: "UTC", unitSystem: "metric", acceptDisclaimer: true }), seg());
    const j = await (await coachPost(req("POST", { message: "I have chest pain and can't breathe" }), seg())).json();
    expect(j.safetyLevel).toBe("emergency"); expect(j.modelCalled).toBe(false);
  });
  it("upload checks real file signature, not the declared type", async () => {
    const mk = (bytes: Uint8Array, type: string) => { const f = new FormData(); f.set("title", "t"); f.set("docType", "other"); f.set("file", new File([bytes as BlobPart], "a.pdf", { type })); return new Request("http://localhost/api/documents", { method: "POST", body: f, headers: { host: "localhost" } }); };
    expect((await docPost(mk(new TextEncoder().encode("MZ not a pdf"), "application/pdf"), seg())).status).toBe(400);
    expect((await docPost(mk(new TextEncoder().encode("%PDF-1.4 ok"), "application/pdf"), seg())).status).toBe(200);
  });
  it("dashboard is empty for a new user and delete-all requires the exact confirmation", async () => {
    const d = await (await dashboardGet(req("GET"), seg())).json();
    expect(d.latestWeight).toBeNull(); expect(d.bmi).toBeNull(); expect(d.wellness.score).toBeNull();
    expect((await accountDelete(req("DELETE", { confirm: "yes" }), seg())).status).toBe(400);
    expect((await accountDelete(req("DELETE", { confirm: "DELETE" }), seg())).status).toBe(200);
  });
  it("is unavailable (503) in production without Supabase credentials", async () => {
    (process.env as any).NODE_ENV = "production";
    const r = await dashboardGet(req("GET"), seg());
    expect(r.status).toBe(503);
  });
});
