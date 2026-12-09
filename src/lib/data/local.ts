import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Profile } from "../health/types";
import { sleepDurationMin } from "../health/calc";
import type { DocumentMeta, Repo, StoredMessage, StoredReport } from "./repo";

/**
 * LOCAL DEVELOPMENT STORE. Single user, JSON file on disk, starts EMPTY (no seeded health data).
 * Refused in production. Not a security boundary: it exists so the app can be exercised without credentials.
 */
type Row = Record<string, any> & { id: string };
interface Store { collections: Record<string, Row[]>; profile: Profile | null; audit: { event: string; entity?: string; entityId?: string; at: string }[] }

export const LOCAL_USER_ID = "local-dev-user";
const dir = () => process.env.LOCAL_DATA_DIR ?? path.join(process.cwd(), ".local-data");
const file = () => path.join(dir(), "store.json");

export function assertLocalAllowed() {
  if (process.env.NODE_ENV === "production") throw new Error("Local data store is disabled in production");
}

function load(): Store {
  try { return JSON.parse(fs.readFileSync(file(), "utf8")) as Store; }
  catch { return { collections: {}, profile: null, audit: [] }; }
}
function save(s: Store) {
  fs.mkdirSync(dir(), { recursive: true });
  const tmp = `${file()}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(s));
  fs.renameSync(tmp, file());
}

const inRange = (d: string, from: string, to: string) => d >= from && d <= to;

export function createLocalRepo(): Repo {
  assertLocalAllowed();
  const col = (s: Store, n: string) => (s.collections[n] ??= []);
  const mut = <T>(fn: (s: Store) => T): T => { const s = load(); const r = fn(s); save(s); return r; };
  const list = <T extends Row>(name: string, dateKey: string | null, from?: string, to?: string): T[] => {
    const rows = col(load(), name) as T[];
    const f = dateKey && from && to ? rows.filter((r) => inRange(String(r[dateKey]), from, to)) : rows;
    return [...f].sort((a, b) => (dateKey ? String(a[dateKey]).localeCompare(String(b[dateKey])) : 0));
  };
  const del = (name: string, id: string) => mut((s) => { s.collections[name] = col(s, name).filter((r) => r.id !== id); });
  const upsertByDate = <T extends Row>(name: string, key: string, date: string, data: Omit<T, "id">): T => mut((s) => {
    const rows = col(s, name);
    const i = rows.findIndex((r) => r[key] === date);
    const row = { ...(i >= 0 ? rows[i] : { id: randomUUID() }), ...data } as Row;
    if (i >= 0) rows[i] = row; else rows.push(row);
    return row as T;
  });
  const add = <T extends Row>(name: string, data: Omit<T, "id">): T => mut((s) => { const row = { id: randomUUID(), ...data } as Row; col(s, name).push(row); return row as T; });

  return {
    mode: "local",
    async getProfile() { return load().profile; },
    async upsertProfile(i) {
      const { acceptDisclaimer, ...rest } = i;
      return mut((s) => {
        const prev = s.profile;
        s.profile = { ...(prev ?? { id: LOCAL_USER_ID }), ...rest, id: LOCAL_USER_ID,
          disclaimerAcceptedAt: acceptDisclaimer ? (prev?.disclaimerAcceptedAt ?? new Date().toISOString()) : (prev?.disclaimerAcceptedAt ?? null) } as Profile;
        return s.profile;
      });
    },
    async listBody(from, to) { return list("body", "measuredDate", from, to); },
    async upsertBody(i) {
      // Merge with the existing entry for that date so adding one metric does not erase others.
      const existing = list<Row>("body", "measuredDate").find((r) => r.measuredDate === i.measuredDate) ?? {};
      const merged: Record<string, unknown> = { ...existing };
      for (const [k, v] of Object.entries(i)) if (v !== undefined && v !== null) merged[k] = v;
      delete merged.id;
      return upsertByDate("body", "measuredDate", i.measuredDate, merged as any);
    },
    async deleteBody(id) { del("body", id); },
    async listMeals(from, to) { return list("meals", "eatenDate", from, to); },
    async createMeal(i) {
      return add("meals", { ...i, items: i.items.map((it) => ({ id: randomUUID(), ...it })) } as any);
    },
    async deleteMeal(id) { del("meals", id); },
    async listWater(from, to) { return list("water", "loggedDate", from, to); },
    async addWater(i) { return add("water", i as any); },
    async deleteWater(id) { del("water", id); },
    async listActivity(from, to) { return list("activity", "activityDate", from, to); },
    async upsertActivity(i) { return upsertByDate("activity", "activityDate", i.activityDate, i as any); },
    async listExercise(from, to) { return list("exercise", "sessionDate", from, to); },
    async addExercise(i) { return add("exercise", i as any); },
    async deleteExercise(id) { del("exercise", id); },
    async listSleep(from, to) { return list("sleep", "sleepDate", from, to); },
    async upsertSleep(i) {
      const duration = i.durationMin ?? sleepDurationMin(i.bedtime, i.wakeTime);
      if (duration == null) throw new Error("Sleep duration could not be determined");
      return upsertByDate("sleep", "sleepDate", i.sleepDate, { ...i, durationMin: duration } as any);
    },
    async deleteSleep(id) { del("sleep", id); },
    async listConditions() { return list("conditions", null); },
    async addCondition(i) { return add("conditions", i as any); },
    async deleteCondition(id) { del("conditions", id); },
    async listMedications() { return list("medications", null); },
    async addMedication(i) { return add("medications", i as any); },
    async setMedicationActive(id, active) { mut((s) => { const r = col(s, "medications").find((x) => x.id === id); if (r) r.active = active; }); },
    async deleteMedication(id) { del("medications", id); },
    async listDocuments() { return list<Row>("documents", null) as unknown as DocumentMeta[]; },
    async addDocument(meta, bytes) {
      const id = randomUUID();
      fs.mkdirSync(path.join(dir(), "files"), { recursive: true });
      fs.writeFileSync(path.join(dir(), "files", id), bytes);
      return add("documents", { ...meta, id, sizeBytes: bytes.byteLength, uploadedAt: new Date().toISOString() } as any) as unknown as DocumentMeta;
    },
    async getDocumentBytes(id) {
      const meta = (col(load(), "documents") as unknown as DocumentMeta[]).find((d) => d.id === id);
      if (!meta) return null;
      return { meta, bytes: new Uint8Array(fs.readFileSync(path.join(dir(), "files", id))) };
    },
    async deleteDocument(id) { del("documents", id); fs.rmSync(path.join(dir(), "files", id), { force: true }); },
    async saveMessage(m) { return add("messages", { ...m, createdAt: new Date().toISOString() } as any) as unknown as StoredMessage; },
    async listMessages(cid) { return list<Row>("messages", null).filter((m) => m.conversationId === cid) as unknown as StoredMessage[]; },
    async latestConversationId() { const c = list<Row>("conversations", null); return c.length ? (c[c.length - 1] as Row).id : null; },
    async newConversation() { return add("conversations", { createdAt: new Date().toISOString() } as any).id; },
    async listReports() { return list<Row>("reports", null) as unknown as StoredReport[]; },
    async saveReport(r) {
      const existing = list<Row>("reports", null).find((x) => x.period === r.period && x.periodStart === r.periodStart);
      if (existing) del("reports", existing.id);
      return add("reports", { ...r, createdAt: new Date().toISOString() } as any) as unknown as StoredReport;
    },
    async audit(event, entity, entityId) { mut((s) => { s.audit.push({ event, entity, entityId, at: new Date().toISOString() }); }); },
    async exportAll() { const s = load(); return { exportedAt: new Date().toISOString(), profile: s.profile, ...s.collections }; },
    async deleteAllData() {
      mut((s) => { s.collections = {}; s.profile = null; s.audit.push({ event: "account_data_deleted", at: new Date().toISOString() }); });
      fs.rmSync(path.join(dir(), "files"), { recursive: true, force: true });
    },
  };
}
