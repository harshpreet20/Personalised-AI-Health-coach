import { DISCLAIMER } from "./triage";

/** Phrases the coach must never emit. Output is replaced with a safe fallback when any matches. */
const BLOCKED: { id: string; pattern: RegExp }[] = [
  { id: "diagnosis", pattern: /\b(you (have|are suffering from|likely have|probably have|definitely have) (a |an )?(diabet\w+|hypertension|cancer|depression|anemi\w+|thyroid\w*|heart disease|sleep apnea|fatty liver|pcos))\b/i },
  { id: "diagnosis2", pattern: /\bi (diagnose|can diagnose)\b|\byour diagnosis is\b/i },
  { id: "med_change", pattern: /\b(you should|you can|try to|go ahead and|i recommend you|it is fine to|it's fine to) (stop|skip|reduce|increase|double|halve|lower|change|start|discontinue) (taking )?(your |the )?(medication|medicine|meds|pills|insulin|dose|tablets|statin|metformin)/i },
  { id: "clinical_claim", pattern: /\bclinically (proven|validated|tested)\b|\bmedically (approved|certified)\b/i },
  { id: "starvation", pattern: /\b(eat|consume) (only |just )?(under |below |less than )?(\d{3}) (calories|kcal)\b/i },
];

export const SAFE_FALLBACK =
  "I could not produce a response that meets safety rules for that question. Please talk with a qualified clinician about it. I can help with questions about your logged data and general wellness habits.";

export interface OutputCheck { ok: boolean; reply: string; blocked: string[] }

export function validateOutput(raw: string): OutputCheck {
  const blocked = BLOCKED.filter((b) => b.pattern.test(raw)).map((b) => b.id);
  if (blocked.length) return { ok: false, reply: `${SAFE_FALLBACK}\n\n${DISCLAIMER}`, blocked };
  const trimmed = raw.trim();
  return { ok: true, reply: trimmed.includes(DISCLAIMER) ? trimmed : `${trimmed}\n\n${DISCLAIMER}`, blocked: [] };
}
