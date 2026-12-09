import type { CoachContext, ContextGate } from "./context";

export interface CompletionRequest { system: string; user: string; ctx: CoachContext; gate: ContextGate; question: string }
export interface CoachProvider { name: "mock" | "openai"; complete(req: CompletionRequest): Promise<string> }

/**
 * Deterministic provider for development and tests. Output is derived only from the gated context.
 * The UI labels replies from this provider as sample output, not AI analysis.
 */
export class MockCoachProvider implements CoachProvider {
  name = "mock" as const;
  async complete({ ctx, gate }: CompletionRequest): Promise<string> {
    if (!gate.hasAnyData) {
      return "I do not have any of your data yet, so I cannot say anything specific. Add your profile, a weight entry, or a few meals and I can summarize them.";
    }
    const parts: string[] = [];
    const p = ctx.period;
    if (p) {
      const bits: string[] = [];
      if (p.avg.steps != null) bits.push(`average steps ${p.avg.steps} on ${p.loggedDays.steps} logged days [steps]`);
      if (p.avg.sleepMin != null) bits.push(`average sleep ${Math.round(p.avg.sleepMin / 6) / 10} h on ${p.loggedDays.sleep} logged nights [sleep]`);
      if (p.avg.waterMl != null) bits.push(`average water ${Math.round(p.avg.waterMl)} ml on ${p.loggedDays.water} logged days [water]`);
      if (p.avg.kcal != null) bits.push(`average intake ${Math.round(p.avg.kcal)} kcal on ${p.loggedDays.nutrition} logged days [kcal]`);
      if (p.weightChangeKg != null) bits.push(`weight change ${p.weightChangeKg} kg across logged weigh-ins [weight_kg]`);
      if (bits.length) parts.push(`From your last ${p.days} days: ${bits.join("; ")}.`);
    }
    const w = ctx.facts.find((f) => f.field === "weight_kg");
    if (w) parts.push(`Your latest weight entry is ${w.value} kg on ${w.date} [weight_kg].`);
    const bmiFact = ctx.facts.find((f) => f.field === "bmi");
    if (bmiFact) parts.push(`BMI is a screening ratio and does not separate muscle from fat [bmi].`);
    if (ctx.estimateFields.length) parts.push(`These are estimates, not clinical measurements: ${ctx.estimateFields.join(", ")}. Trends matter more than single readings.`);
    if (gate.missing.length) parts.push(`I do not have: ${gate.missing.join(", ")}. Please log them for more specific guidance.`);
    if (ctx.conditions.length || ctx.medications.length) parts.push("You have recorded health conditions or medications, so please confirm any change in diet or exercise with your clinician.");
    parts.push("(Sample response from the built-in mock provider. Connect an AI provider for conversational answers.)");
    return parts.join("\n\n");
  }
}

/**
 * OpenAI Chat Completions over fetch. Server side only. NOT exercised against the live API in this build.
 * The key is read from the environment and never sent to the browser.
 */
export class OpenAICoachProvider implements CoachProvider {
  name = "openai" as const;
  constructor(private apiKey: string, private model: string, private timeoutMs = 25000) {}
  async complete({ system, user }: CompletionRequest): Promise<string> {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), this.timeoutMs);
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({
          model: this.model,
          temperature: 0.2,
          max_tokens: 600,
          messages: [{ role: "system", content: system }, { role: "user", content: user }],
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`provider_error_${res.status}`);
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = json.choices?.[0]?.message?.content;
      if (!text) throw new Error("provider_empty");
      return text;
    } finally { clearTimeout(t); }
  }
}

export function getProvider(env: Record<string, string | undefined> = process.env): CoachProvider {
  if (env.OPENAI_API_KEY && env.OPENAI_MODEL) return new OpenAICoachProvider(env.OPENAI_API_KEY, env.OPENAI_MODEL);
  return new MockCoachProvider();
}
