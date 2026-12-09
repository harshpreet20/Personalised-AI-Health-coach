"use client";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader, Select, SourceBadge } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, fmt, post, today, useApi } from "@/lib/client/api";
import { num, showWeight, toKg, weightLabel, type Units } from "@/lib/client/units";
import { bmi, bmiCategory } from "@/lib/health/calc";
import { addDays } from "@/lib/health/dates";
import { useState } from "react";

const FIELDS: { name: string; label: string; unit: string; hint?: string; step?: string }[] = [
  { name: "bodyFatPct", label: "Body fat", unit: "%" },
  { name: "visceralFat", label: "Visceral fat", unit: "rating", hint: "Scale rating, not a clinical measure." },
  { name: "subcutaneousFatPct", label: "Subcutaneous fat", unit: "%" },
  { name: "skeletalMusclePct", label: "Skeletal muscle", unit: "%" },
  { name: "totalBodyWaterPct", label: "Total body water", unit: "%" },
  { name: "bodyProteinPct", label: "Body protein", unit: "%" },
  { name: "boneMassKg", label: "Bone mass", unit: "kg", step: "0.1" },
  { name: "metabolicAge", label: "Metabolic age", unit: "years", hint: "Device estimate." },
  { name: "bmrKcal", label: "Basal metabolic rate", unit: "kcal/day", hint: "Device estimate." },
];

export default function Body() {
  const to = today();
  const { data, reload } = useApi<{ items: any[] }>(`/api/body?from=${addDays(to, -89)}&to=${to}`);
  const { data: prof } = useApi<{ profile: any }>("/api/profile");
  const save = useSave();
  const [warnings, setWarnings] = useState<string[]>([]);
  const u: Units = prof?.profile?.unitSystem ?? "metric";
  const height = prof?.profile?.heightCm;
  const items = [...(data?.items ?? [])].reverse();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const w = num(f.get("weight"));
    const body: Record<string, unknown> = { measuredDate: String(f.get("date")), source: f.get("source"), verified: f.get("verified") === "on" };
    if (w != null) body.weightKg = toKg(w, u);
    for (const x of FIELDS) { const v = num(f.get(x.name)); if (v != null) body[x.name] = x.name === "boneMassKg" ? (u === "metric" ? v : toKg(v, u)) : v; }
    if (String(f.get("balance") ?? "").trim()) body.bodyBalance = String(f.get("balance")).trim();
    void save.run(async () => { const r = await post("/api/body", body); setWarnings(r.warnings ?? []); form.reset(); await reload(); }, "Saved.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Body" subtitle="Weight and body composition. Scale values are estimates, not clinical measurements." />
      <form onSubmit={submit} className="space-y-4">
        <Card title="New entry">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date"><Input type="date" name="date" defaultValue={to} max={to} required /></Field>
            <Field label={`Weight (${weightLabel(u)})`}><Input type="number" inputMode="decimal" name="weight" step="0.1" min="0" /></Field>
            <Field label="Source"><Select name="source" defaultValue="device_estimate"><option value="device_estimate">Smart scale or device estimate</option><option value="manual">Entered by me</option><option value="clinician">From a clinician</option></Select></Field>
            <label className="flex min-h-11 items-center gap-3 self-end"><input type="checkbox" name="verified" className="size-6" /> <span>I have verified these values</span></label>
          </div>
        </Card>
        <Card title="Body composition (optional)">
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS.map((x) => (
              <Field key={x.name} label={`${x.label} (${x.name === "boneMassKg" ? weightLabel(u) : x.unit})`} hint={x.hint}><Input type="number" inputMode="decimal" name={x.name} step={x.step ?? "0.1"} min="0" /></Field>
            ))}
            <Field label="Body balance" hint="For example, the segmental note from your device."><Input name="balance" maxLength={120} /></Field>
          </div>
        </Card>
        {save.error && <Banner tone="bad" title="Not saved">{save.error}</Banner>}
        {save.notice && <Banner tone="good">{save.notice}</Banner>}
        {warnings.map((w) => <Banner key={w} tone="warn">{w}</Banner>)}
        <Button type="submit" disabled={save.saving} className="w-full">{save.saving ? "Saving..." : "Save entry"}</Button>
      </form>

      <Card title="History">
        {items.length === 0 ? <EmptyState title="No entries yet" body="Your first weigh-in will appear here. BMI is calculated from your weight and height." /> : (
          <ul className="divide-y divide-sep">
            {items.map((m) => {
              const b = bmi(m.weightKg, height);
              return (
                <li key={m.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <div className="font-semibold">{m.measuredDate}{m.weightKg != null && <> &middot; {fmt(showWeight(m.weightKg, u), 1)} {weightLabel(u)}</>}</div>
                    <div className="text-[0.9375rem] text-label2">
                      {b != null ? `BMI ${b} (${bmiCategory(b).replace(/_/g, " ")})` : m.weightKg != null ? "Add your height in Profile to see BMI" : ""}
                      {m.bodyFatPct != null && ` · Body fat ${m.bodyFatPct}%`}{m.skeletalMusclePct != null && ` · Muscle ${m.skeletalMusclePct}%`}{m.visceralFat != null && ` · Visceral ${m.visceralFat}`}
                      {m.totalBodyWaterPct != null && ` · Water ${m.totalBodyWaterPct}%`}{m.bmrKcal != null && ` · BMR ${m.bmrKcal}`}{m.metabolicAge != null && ` · Metabolic age ${m.metabolicAge}`}
                    </div>
                    <div className="mt-1"><SourceBadge source={m.source} verified={m.verified} /></div>
                  </div>
                  <Button variant="plain" aria-label={`Delete entry for ${m.measuredDate}`} onClick={() => save.run(async () => { await api(`/api/body/${m.id}`, { method: "DELETE" }); await reload(); })}>Delete</Button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
