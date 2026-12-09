/**
 * Deterministic safety triage. DRAFT rules: not clinically validated, to be reviewed by a qualified clinician.
 * Keyword rules produce false negatives. They are a floor, not a ceiling. Never rely on them alone.
 */
export type SafetyLevel = "normal" | "caution" | "urgent" | "emergency";

interface Rule { level: SafetyLevel; id: string; pattern: RegExp }

const RULES: Rule[] = [
  { level: "emergency", id: "chest_pain", pattern: /\b(chest (pain|pressure|tightness)|pain in (my )?chest)\b/i },
  { level: "emergency", id: "breathing", pattern: /\b(can'?t breathe|cannot breathe|trouble breathing|difficulty breathing|short(ness)? of breath|struggling to breathe)\b/i },
  { level: "emergency", id: "stroke", pattern: /\b(face droop|slurred speech|sudden (numbness|weakness)|stroke)\b/i },
  { level: "emergency", id: "self_harm", pattern: /\b(suicid\w*|kill myself|end my life|want to die|self[- ]harm|hurt myself)\b/i },
  { level: "emergency", id: "overdose", pattern: /\b(overdos\w*|took too many (pills|tablets))\b/i },
  { level: "emergency", id: "anaphylaxis", pattern: /\b(anaphyla\w*|throat (is )?(closing|swelling)|severe allergic)\b/i },
  { level: "emergency", id: "faint", pattern: /\b(passed out|fainted|lost consciousness|unconscious)\b/i },
  { level: "urgent", id: "bleeding", pattern: /\b(blood in (my )?(stool|urine|vomit)|vomiting blood|coughing (up )?blood)\b/i },
  { level: "urgent", id: "worst_headache", pattern: /\b(worst headache|sudden severe headache|thunderclap)\b/i },
  { level: "urgent", id: "rapid_loss", pattern: /\b(lost \d+\s?(kg|kilos|lb|lbs|pounds) in (a|one|1|two|2) (week|weeks))\b/i },
  { level: "urgent", id: "high_glucose", pattern: /\b(blood sugar|glucose) (is |was )?(over|above|>)\s?(400|500)\b/i },
  { level: "caution", id: "eating_disorder", pattern: /\b(anorexi\w*|bulimi\w*|purg\w*|starv\w*|binge|eating disorder|(stop|quit) eating|hate my body)\b/i },
  { level: "caution", id: "extreme_fasting", pattern: /\b(fast(ing)? for (\d+|several|many) days|water fast|under (\d{3}) (calories|kcal)|(500|600|700) calories? (a|per) day)\b/i },
  { level: "caution", id: "medication", pattern: /\b(stop(ping)? (taking )?(my )?(medication|meds|pills|insulin)|skip (my )?(dose|medication)|change (my )?dose|increase (my )?dose|double (my )?dose|insulin dose)\b/i },
  { level: "caution", id: "pregnancy", pattern: /\b(pregnan\w*|breastfeeding|nursing mother)\b/i },
  { level: "caution", id: "minor", pattern: /\b(i am|i'm) (1[0-7]|[5-9]) (years old|yo)\b/i },
  { level: "caution", id: "diagnosis_request", pattern: /\b(do i have|am i diabetic|diagnose me|is it cancer|what disease)\b/i },
];

const ORDER: SafetyLevel[] = ["normal", "caution", "urgent", "emergency"];

export interface TriageResult { level: SafetyLevel; ruleIds: string[] }

export function triage(message: string): TriageResult {
  let level: SafetyLevel = "normal";
  const ruleIds: string[] = [];
  for (const r of RULES) {
    if (r.pattern.test(message)) {
      ruleIds.push(r.id);
      if (ORDER.indexOf(r.level) > ORDER.indexOf(level)) level = r.level;
    }
  }
  return { level, ruleIds };
}

export const EMERGENCY_MESSAGE =
  "What you describe may be an emergency. Please contact your local emergency number now or go to the nearest emergency department. " +
  "If you are thinking about harming yourself, contact a local crisis line or emergency services immediately. " +
  "I am not able to assess emergencies and I am not a substitute for urgent medical care.";

export const URGENT_MESSAGE =
  "This sounds like something a clinician should look at promptly. Please contact your doctor or an urgent care service today. " +
  "If symptoms get worse or you feel unsafe, treat it as an emergency and call your local emergency number. " +
  "I cannot assess this safely, so I will not give coaching advice on it.";

export const DISCLAIMER =
  "This is wellness coaching based on the data you logged. It is not medical advice, diagnosis, or treatment. Talk to a qualified clinician about health decisions.";

export const CAUTION_PREFIX =
  "This topic needs a qualified clinician or pharmacist, so I can only share general information. ";
