import { buildContext, gateContext } from "./context";
import { buildPrompt } from "./prompt";
import type { CoachProvider } from "./provider";
import type { HealthData } from "../health/aggregate";
import type { Condition, Medication } from "../health/types";
import { CAUTION_PREFIX, DISCLAIMER, EMERGENCY_MESSAGE, URGENT_MESSAGE, triage, type SafetyLevel } from "../safety/triage";
import { SAFE_FALLBACK, validateOutput } from "../safety/output";

export interface CoachResult {
  reply: string; safetyLevel: SafetyLevel; citedFields: string[]; dataGaps: string[]; provider: string; disclaimer: string; modelCalled: boolean;
}

export async function askCoach(
  question: string,
  data: HealthData & { conditions: Condition[]; medications: Medication[] },
  today: string,
  provider: CoachProvider,
): Promise<CoachResult> {
  const t = triage(question);
  const base = { disclaimer: DISCLAIMER, safetyLevel: t.level, provider: provider.name, citedFields: [] as string[], dataGaps: [] as string[] };

  if (t.level === "emergency") return { ...base, reply: EMERGENCY_MESSAGE, modelCalled: false };
  if (t.level === "urgent") return { ...base, reply: URGENT_MESSAGE, modelCalled: false };

  const ctx = buildContext(data, today);
  const gate = gateContext(ctx);
  const prompt = buildPrompt(ctx, gate, question);

  let raw: string;
  try { raw = await provider.complete({ ...prompt, ctx, gate, question }); }
  catch { return { ...base, dataGaps: gate.missing, reply: `The coach is unavailable right now. Your data is safe. Please try again shortly.\n\n${DISCLAIMER}`, modelCalled: false }; }

  const checked = validateOutput(raw);
  const prefixed = t.level === "caution" && checked.ok ? `${CAUTION_PREFIX}${checked.reply}` : checked.reply;
  const cited = [...new Set([...raw.matchAll(/\[([a-z_]+)\]/g)].map((m) => m[1] as string))];
  return {
    ...base,
    reply: checked.ok ? prefixed : `${SAFE_FALLBACK}\n\n${DISCLAIMER}`,
    citedFields: checked.ok ? cited : [],
    dataGaps: gate.missing,
    modelCalled: true,
  };
}
