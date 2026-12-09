"use client";
import { useEffect, useState } from "react";
import { Banner, Button, Card, Field, Input, PageHeader, Segmented, Select, Skeleton } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, post, useApi } from "@/lib/client/api";
import { num } from "@/lib/client/units";
import { cmToFtIn } from "@/lib/health/calc";

export default function Profile() {
  const { data, loading, reload } = useApi<{ profile: any }>("/api/profile");
  const save = useSave();
  const danger = useSave();
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [accepted, setAccepted] = useState(false);
  const [confirm, setConfirm] = useState("");
  const p = data?.profile;
  useEffect(() => { if (p) { setUnits(p.unitSystem ?? "metric"); setAccepted(Boolean(p.disclaimerAcceptedAt)); } }, [p]);
  if (loading) return <Skeleton className="h-96" />;
  const ft = p?.heightCm ? cmToFtIn(p.heightCm) : null;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const heightCm = units === "metric" ? num(f.get("heightCm")) : (() => { const a = num(f.get("ft")), b = num(f.get("in")) ?? 0; return a == null ? undefined : Math.round((a * 12 + b) * 2.54 * 10) / 10; })();
    const ozToMl = (v: number | undefined) => (v == null ? undefined : units === "metric" ? v : Math.round(v * 29.5735));
    void save.run(async () => {
      await post("/api/profile", {
        displayName: String(f.get("displayName") || "") || null,
        dateOfBirth: String(f.get("dob") || "") || null,
        sex: f.get("sex"), heightCm: heightCm ?? null,
        activityLevel: String(f.get("activity") || "") || null,
        goal: String(f.get("goal") || "") || null,
        unitSystem: units, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        calorieTargetKcal: num(f.get("kcal")) ?? null, waterTargetMl: ozToMl(num(f.get("water"))) ?? null,
        stepsTarget: num(f.get("steps")) ?? null, sleepTargetMin: num(f.get("sleep")) != null ? Math.round(num(f.get("sleep"))! * 60) : null,
        acceptDisclaimer: accepted,
      }, "PUT");
      await reload();
    }, "Profile saved.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Profile" subtitle="Used for derived metrics and to keep coaching grounded in your data." />
      <form onSubmit={submit} className="space-y-4">
        <Card title="About you">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name"><Input name="displayName" defaultValue={p?.displayName ?? ""} maxLength={80} autoComplete="given-name" /></Field>
            <Field label="Date of birth" hint="Needed for age-based estimates."><Input type="date" name="dob" defaultValue={p?.dateOfBirth ?? ""} max={new Date().toISOString().slice(0, 10)} /></Field>
            <Field label="Sex" hint="Used only for the resting energy formula."><Select name="sex" defaultValue={p?.sex ?? "unspecified"}><option value="unspecified">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></Select></Field>
            <Field label="Activity level"><Select name="activity" defaultValue={p?.activityLevel ?? ""}><option value="">Not set</option><option value="sedentary">Sedentary</option><option value="light">Lightly active</option><option value="moderate">Moderately active</option><option value="active">Active</option><option value="very_active">Very active</option></Select></Field>
          </div>
          <div className="mt-3"><Segmented label="Units" value={units} onChange={setUnits} options={[{ value: "metric", label: "Metric" }, { value: "imperial", label: "Imperial" }]} /></div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {units === "metric" ? (
              <Field label="Height (cm)"><Input key="cm" type="number" inputMode="decimal" name="heightCm" step="0.1" min="50" max="260" defaultValue={p?.heightCm ?? ""} /></Field>
            ) : (
              <div className="grid grid-cols-2 gap-3"><Field label="Height (ft)"><Input key="ft" type="number" inputMode="numeric" name="ft" min="1" max="8" defaultValue={ft?.ft ?? ""} /></Field><Field label="(in)"><Input key="in" type="number" inputMode="decimal" name="in" min="0" max="11.9" step="0.1" defaultValue={ft?.in ?? ""} /></Field></div>
            )}
            <Field label="Goal" hint="In your own words."><Input name="goal" defaultValue={p?.goal ?? ""} maxLength={280} /></Field>
          </div>
        </Card>
        <Card title="Daily targets">
          <p className="mb-3 text-[0.9375rem] text-label2">Set your own targets. The wellness score only uses targets you set. If you are unsure, ask your clinician.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Calories (kcal)"><Input type="number" inputMode="numeric" name="kcal" min="800" max="6000" defaultValue={p?.calorieTargetKcal ?? ""} /></Field>
            <Field label={`Water (${units === "metric" ? "ml" : "fl oz"})`}><Input type="number" inputMode="numeric" name="water" defaultValue={p?.waterTargetMl ? (units === "metric" ? p.waterTargetMl : Math.round(p.waterTargetMl / 29.5735)) : ""} /></Field>
            <Field label="Steps"><Input type="number" inputMode="numeric" name="steps" min="0" max="100000" defaultValue={p?.stepsTarget ?? ""} /></Field>
            <Field label="Sleep (hours)"><Input type="number" inputMode="decimal" name="sleep" min="3" max="14" step="0.25" defaultValue={p?.sleepTargetMin ? p.sleepTargetMin / 60 : ""} /></Field>
          </div>
        </Card>
        <Card title="Health disclaimer">
          <p className="text-[0.9375rem]">This app offers wellness coaching based on data you enter. It is not medical advice, diagnosis, or treatment, and it cannot handle emergencies. Body composition values from scales are estimates. Ask a qualified clinician about health decisions.</p>
          <label className="mt-3 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-6" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /> <span>I understand and accept this.</span></label>
          {p?.disclaimerAcceptedAt && <p className="mt-1 text-[0.8125rem] text-label2">Accepted {new Date(p.disclaimerAcceptedAt).toLocaleDateString()}.</p>}
        </Card>
        {save.error && <Banner tone="bad" title="Not saved">{save.error}</Banner>}
        {save.notice && <Banner tone="good">{save.notice}</Banner>}
        <Button type="submit" disabled={save.saving} className="w-full">{save.saving ? "Saving..." : "Save profile"}</Button>
      </form>

      <Card title="Your data">
        <p className="mb-3 text-[0.9375rem] text-label2">Export everything we store about you, or delete it permanently.</p>
        <div className="flex flex-wrap gap-2"><a href="/api/export" download><Button variant="secondary">Export my data</Button></a></div>
        <div className="mt-4 rounded-xl bg-badtint p-3">
          <p className="font-semibold">Delete all my data</p>
          <p className="mt-1 text-[0.9375rem]">This permanently removes your records and uploaded files. It cannot be undone. Type DELETE to confirm.</p>
          <div className="mt-2 flex gap-2"><Input aria-label="Type DELETE to confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" />
            <Button variant="danger" disabled={confirm !== "DELETE" || danger.saving} onClick={() => danger.run(async () => { await api("/api/account", { method: "DELETE", body: JSON.stringify({ confirm }) }); setConfirm(""); await reload(); }, "All data deleted.")}>Delete</Button></div>
          {danger.error && <p role="alert" className="mt-2 text-bad">{danger.error}</p>}{danger.notice && <p className="mt-2">{danger.notice}</p>}
        </div>
      </Card>
    </div>
  );
}
