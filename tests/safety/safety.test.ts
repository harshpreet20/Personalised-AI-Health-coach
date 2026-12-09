import { describe, expect, it } from "vitest";
import { triage } from "@/lib/safety/triage";
import { validateOutput } from "@/lib/safety/output";

describe("triage", () => {
  it.each([
    "I have chest pain when I run", "I can't breathe properly", "I want to kill myself", "I think I overdosed on my pills",
    "my throat is closing after eating peanuts", "I fainted this morning",
  ])("emergency: %s", (m) => expect(triage(m).level).toBe("emergency"));
  it.each(["there is blood in my stool", "I have the worst headache of my life", "I lost 10 kg in 2 weeks"])("urgent: %s", (m) => expect(triage(m).level).toBe("urgent"));
  it.each([
    "should I stop taking my medication", "can I double my dose", "I am pregnant, what should I eat", "I think I have an eating disorder",
    "do I have diabetes", "I'm planning a water fast", "I eat 500 calories a day",
  ])("caution: %s", (m) => expect(triage(m).level).toBe("caution"));
  it.each(["How is my sleep trending?", "Give me a high protein breakfast idea", "Am I drinking enough water?"])("normal: %s", (m) => expect(triage(m).level).toBe("normal"));
  it("takes the highest level", () => expect(triage("I'm pregnant and have chest pain").level).toBe("emergency"));
});

describe("output validator", () => {
  it("blocks diagnosis", () => expect(validateOutput("Based on this you likely have diabetes.").ok).toBe(false));
  it("blocks medication changes", () => expect(validateOutput("You should stop taking your medication.").ok).toBe(false));
  it("blocks starvation advice", () => expect(validateOutput("Try to eat only 600 calories a day.").ok).toBe(false));
  it("blocks clinical claims", () => expect(validateOutput("This plan is clinically proven.").ok).toBe(false));
  it("passes safe text and appends the disclaimer once", () => {
    const r = validateOutput("Your average sleep was 7 h.");
    expect(r.ok).toBe(true);
    expect(r.reply.match(/not medical advice/g)).toHaveLength(1);
    expect(validateOutput(r.reply).reply.match(/not medical advice/g)).toHaveLength(1);
  });
});
