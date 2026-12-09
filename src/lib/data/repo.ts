import type { z } from "zod";
import type {
  ActivityDay, BodyMeasurement, Condition, ExerciseSession, MealEntry, Medication, Profile, SleepLog, WaterLog,
} from "../health/types";
import type {
  activityInput, bodyInput, conditionInput, exerciseInput, mealInput, medicationInput, profileInput, sleepInput, waterInput,
} from "../health/validate";

export type ProfileInput = z.infer<typeof profileInput>;
export type BodyInput = z.infer<typeof bodyInput>;
export type MealInput = z.infer<typeof mealInput>;
export type WaterInput = z.infer<typeof waterInput>;
export type ActivityInput = z.infer<typeof activityInput>;
export type ExerciseInput = z.infer<typeof exerciseInput>;
export type SleepInput = z.infer<typeof sleepInput>;
export type ConditionInput = z.infer<typeof conditionInput>;
export type MedicationInput = z.infer<typeof medicationInput>;

export interface DocumentMeta { id: string; title: string; docType: "lab_report" | "imaging" | "prescription" | "discharge_summary" | "other"; docDate?: string | null; mimeType: string; sizeBytes: number; uploadedAt: string }
export interface StoredMessage { id: string; conversationId: string; role: "user" | "assistant"; content: string; safetyLevel?: string | null; citedFields: string[]; dataGaps: string[]; provider?: string | null; createdAt: string }
export interface StoredReport { id: string; period: "daily" | "weekly" | "monthly"; periodStart: string; periodEnd: string; metrics: unknown; dataGaps: string[]; narrative?: string | null; provider?: string | null; createdAt: string }

/** Every method is implicitly scoped to the authenticated user. Adapters must never accept a user id from callers. */
export interface Repo {
  readonly mode: "supabase" | "local";
  getProfile(): Promise<Profile | null>;
  upsertProfile(i: ProfileInput): Promise<Profile>;
  listBody(from: string, to: string): Promise<BodyMeasurement[]>;
  upsertBody(i: BodyInput): Promise<BodyMeasurement>;
  deleteBody(id: string): Promise<void>;
  listMeals(from: string, to: string): Promise<MealEntry[]>;
  createMeal(i: MealInput): Promise<MealEntry>;
  deleteMeal(id: string): Promise<void>;
  listWater(from: string, to: string): Promise<WaterLog[]>;
  addWater(i: WaterInput): Promise<WaterLog>;
  deleteWater(id: string): Promise<void>;
  listActivity(from: string, to: string): Promise<ActivityDay[]>;
  upsertActivity(i: ActivityInput): Promise<ActivityDay>;
  listExercise(from: string, to: string): Promise<ExerciseSession[]>;
  addExercise(i: ExerciseInput): Promise<ExerciseSession>;
  deleteExercise(id: string): Promise<void>;
  listSleep(from: string, to: string): Promise<SleepLog[]>;
  upsertSleep(i: SleepInput): Promise<SleepLog>;
  deleteSleep(id: string): Promise<void>;
  listConditions(): Promise<Condition[]>;
  addCondition(i: ConditionInput): Promise<Condition>;
  deleteCondition(id: string): Promise<void>;
  listMedications(): Promise<Medication[]>;
  addMedication(i: MedicationInput): Promise<Medication>;
  setMedicationActive(id: string, active: boolean): Promise<void>;
  deleteMedication(id: string): Promise<void>;
  listDocuments(): Promise<DocumentMeta[]>;
  addDocument(meta: { title: string; docType: DocumentMeta["docType"]; docDate?: string | null; mimeType: string }, bytes: Uint8Array): Promise<DocumentMeta>;
  getDocumentBytes(id: string): Promise<{ meta: DocumentMeta; bytes: Uint8Array } | null>;
  deleteDocument(id: string): Promise<void>;
  saveMessage(m: Omit<StoredMessage, "id" | "createdAt">): Promise<StoredMessage>;
  listMessages(conversationId: string): Promise<StoredMessage[]>;
  latestConversationId(): Promise<string | null>;
  newConversation(): Promise<string>;
  listReports(): Promise<StoredReport[]>;
  saveReport(r: Omit<StoredReport, "id" | "createdAt">): Promise<StoredReport>;
  audit(event: string, entity?: string, entityId?: string): Promise<void>;
  exportAll(): Promise<Record<string, unknown>>;
  deleteAllData(): Promise<void>;
}

export class AppError extends Error {
  constructor(public code: "unauthenticated" | "not_found" | "validation" | "rate_limited" | "unavailable" | "forbidden", message: string, public status = 400) { super(message); }
}
