import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { sleepDurationMin } from "../health/calc";
import { AppError, type DocumentMeta, type Repo, type StoredMessage, type StoredReport } from "./repo";

/**
 * Supabase adapter. Uses the per-request, user-scoped client so Postgres RLS is the authorization boundary.
 * The service role key is never used here. NOT verified against a live database in this build.
 */
const snake = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const camel = (k: string) => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
const toDb = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [snake(k), v]));
const fromDb = <T>(o: Record<string, any>): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [camel(k), v])) as T;

// Column that holds the calendar date per table, and the name each adapter table exposes.
const DATE_COL = { body_measurements: "measured_date", meal_entries: "eaten_date", water_logs: "logged_date", activity_days: "activity_date", exercise_sessions: "session_date", sleep_logs: "sleep_date" } as const;

export function createSupabaseRepo(sb: SupabaseClient, userId: string): Repo {
  const fail = (e: { message: string } | null) => { if (e) throw new AppError("unavailable", "Data service error", 502); };
  const owned = { user_id: userId };

  async function list<T>(table: keyof typeof DATE_COL, from: string, to: string, select = "*"): Promise<T[]> {
    const col = DATE_COL[table];
    const { data, error } = await sb.from(table).select(select).gte(col, from).lte(col, to).order(col, { ascending: true });
    fail(error); return (data ?? []).map((r) => fromDb<T>(r as unknown as Record<string, any>));
  }
  async function simpleList<T>(table: string, order = "created_at"): Promise<T[]> {
    const { data, error } = await sb.from(table).select("*").order(order, { ascending: true });
    fail(error); return (data ?? []).map((r) => fromDb<T>(r));
  }
  async function insert<T>(table: string, row: Record<string, unknown>): Promise<T> {
    const { data, error } = await sb.from(table).insert({ ...toDb(row), ...owned }).select().single();
    fail(error); return fromDb<T>(data as Record<string, any>);
  }
  async function upsert<T>(table: string, row: Record<string, unknown>, conflict: string): Promise<T> {
    const { data, error } = await sb.from(table).upsert({ ...toDb(row), ...owned }, { onConflict: `user_id,${conflict}` }).select().single();
    fail(error); return fromDb<T>(data as Record<string, any>);
  }
  async function remove(table: string, id: string) { const { error } = await sb.from(table).delete().eq("id", id); fail(error); }

  const repo: Repo = {
    mode: "supabase",
    async getProfile() { const { data, error } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle(); fail(error); return data ? fromDb(data) : null; },
    async upsertProfile(i) {
      const { acceptDisclaimer, ...rest } = i;
      const prev = await repo.getProfile();
      const row = { ...toDb(rest), id: userId, disclaimer_accepted_at: acceptDisclaimer ? (prev?.disclaimerAcceptedAt ?? new Date().toISOString()) : (prev?.disclaimerAcceptedAt ?? null) };
      const { data, error } = await sb.from("profiles").upsert(row).select().single(); fail(error); return fromDb(data);
    },
    listBody: (f, t) => list("body_measurements", f, t),
    async upsertBody(i) {
      // Only send provided metrics so adding one value never erases others recorded the same day.
      const row = Object.fromEntries(Object.entries(i).filter(([, v]) => v !== undefined && v !== null));
      return upsert("body_measurements", row, "measured_date");
    },
    deleteBody: (id) => remove("body_measurements", id),
    async listMeals(from, to) {
      const { data, error } = await sb.from("meal_entries").select("*, meal_items(*)").gte("eaten_date", from).lte("eaten_date", to).order("eaten_date");
      fail(error);
      return (data ?? []).map((r: any) => { const { meal_items, ...m } = r; return { ...fromDb<any>(m), items: (meal_items ?? []).map((x: any) => fromDb(x)) }; });
    },
    async createMeal(i) {
      const { items, ...meal } = i;
      const created = await insert<any>("meal_entries", meal);
      const { data, error } = await sb.from("meal_items").insert(items.map((it) => ({ ...toDb(it), meal_id: created.id, user_id: userId }))).select();
      if (error) { await sb.from("meal_entries").delete().eq("id", created.id); fail(error); }
      return { ...created, items: (data ?? []).map((x) => fromDb(x)) };
    },
    deleteMeal: (id) => remove("meal_entries", id),
    listWater: (f, t) => list("water_logs", f, t),
    addWater: (i) => insert("water_logs", i),
    deleteWater: (id) => remove("water_logs", id),
    listActivity: (f, t) => list("activity_days", f, t),
    upsertActivity: (i) => upsert("activity_days", i, "activity_date"),
    listExercise: (f, t) => list("exercise_sessions", f, t),
    addExercise: (i) => insert("exercise_sessions", i),
    deleteExercise: (id) => remove("exercise_sessions", id),
    listSleep: (f, t) => list("sleep_logs", f, t),
    async upsertSleep(i) {
      const duration = i.durationMin ?? sleepDurationMin(i.bedtime, i.wakeTime);
      if (duration == null) throw new AppError("validation", "Sleep duration could not be determined");
      return upsert("sleep_logs", { ...i, durationMin: duration }, "sleep_date");
    },
    deleteSleep: (id) => remove("sleep_logs", id),
    listConditions: () => simpleList("medical_conditions"),
    addCondition: (i) => insert("medical_conditions", i),
    deleteCondition: (id) => remove("medical_conditions", id),
    listMedications: () => simpleList("medications"),
    addMedication: (i) => insert("medications", i),
    async setMedicationActive(id, active) { const { error } = await sb.from("medications").update({ active }).eq("id", id); fail(error); },
    deleteMedication: (id) => remove("medications", id),
    listDocuments: () => simpleList<DocumentMeta>("medical_documents", "uploaded_at"),
    async addDocument(meta, bytes) {
      const ext = meta.mimeType === "application/pdf" ? "pdf" : meta.mimeType === "image/png" ? "png" : "jpg";
      const path = `${userId}/${randomUUID()}.${ext}`; // never derived from the client file name
      const up = await sb.storage.from("medical-documents").upload(path, bytes, { contentType: meta.mimeType, upsert: false });
      fail(up.error);
      try { return await insert<DocumentMeta>("medical_documents", { ...meta, storagePath: path, sizeBytes: bytes.byteLength }); }
      catch (e) { await sb.storage.from("medical-documents").remove([path]); throw e; }
    },
    async getDocumentBytes(id) {
      const { data, error } = await sb.from("medical_documents").select("*").eq("id", id).maybeSingle(); fail(error);
      if (!data) return null;
      const dl = await sb.storage.from("medical-documents").download(data.storage_path); fail(dl.error);
      return { meta: fromDb<DocumentMeta>(data), bytes: new Uint8Array(await dl.data!.arrayBuffer()) };
    },
    async deleteDocument(id) {
      const { data } = await sb.from("medical_documents").select("storage_path").eq("id", id).maybeSingle();
      if (data) await sb.storage.from("medical-documents").remove([data.storage_path]);
      await remove("medical_documents", id);
    },
    async saveMessage(m) {
      const { data, error } = await sb.from("ai_messages").insert({ conversation_id: m.conversationId, user_id: userId, role: m.role, content: m.content, safety_level: m.safetyLevel ?? null, cited_fields: m.citedFields, data_gaps: m.dataGaps, provider: m.provider ?? null }).select().single();
      fail(error); return fromDb<StoredMessage>(data);
    },
    async listMessages(cid) { const { data, error } = await sb.from("ai_messages").select("*").eq("conversation_id", cid).order("created_at"); fail(error); return (data ?? []).map((r) => fromDb<StoredMessage>(r)); },
    async latestConversationId() { const { data, error } = await sb.from("ai_conversations").select("id").order("created_at", { ascending: false }).limit(1); fail(error); return data?.[0]?.id ?? null; },
    async newConversation() { const { data, error } = await sb.from("ai_conversations").insert({ user_id: userId }).select("id").single(); fail(error); return data!.id as string; },
    listReports: () => simpleList<StoredReport>("reports"),
    async saveReport(r) {
      const { data, error } = await sb.from("reports").upsert({ user_id: userId, period: r.period, period_start: r.periodStart, period_end: r.periodEnd, metrics: r.metrics, data_gaps: r.dataGaps, narrative: r.narrative ?? null, provider: r.provider ?? null }, { onConflict: "user_id,period,period_start" }).select().single();
      fail(error); return fromDb<StoredReport>(data);
    },
    async audit(event, entity, entityId) { await sb.from("audit_log").insert({ user_id: userId, event, entity: entity ?? null, entity_id: entityId ?? null }); },
    async exportAll() {
      const tables = ["profiles", "body_measurements", "meal_entries", "meal_items", "water_logs", "activity_days", "exercise_sessions", "sleep_logs", "medical_conditions", "medications", "medical_documents", "ai_conversations", "ai_messages", "reports"];
      const out: Record<string, unknown> = { exportedAt: new Date().toISOString() };
      for (const t of tables) { const { data, error } = await sb.from(t).select("*"); fail(error); out[t] = data; }
      return out;
    },
    async deleteAllData() {
      // Deleting rows through RLS. Removing the auth user itself needs the admin API and is a separate, server-only job (see docs).
      const docs = await repo.listDocuments();
      for (const d of docs) await repo.deleteDocument(d.id);
      for (const t of ["reports", "ai_messages", "ai_conversations", "medical_documents", "medications", "medical_conditions", "sleep_logs", "exercise_sessions", "activity_days", "water_logs", "meal_items", "meal_entries", "body_measurements"]) {
        const { error } = await sb.from(t).delete().eq("user_id", userId); fail(error);
      }
      const { error } = await sb.from("profiles").delete().eq("id", userId); fail(error);
      await repo.audit("account_data_deleted");
    },
  };
  return repo;
}
