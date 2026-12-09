"use client";
import { useState } from "react";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader, Segmented } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, hm, post, today, useApi } from "@/lib/client/api";
import { num } from "@/lib/client/units";
import { addDays } from "@/lib/health/dates";

export default function Sleep() {
  const d = today();
  const { data, reload } = useApi<{ items: any[] }>(`/api/sleep?from=${addDays(d, -13)}&to=${d}`);
  const save = useSave();
  const [mode, setMode] = useState<"times" | "duration">("times");
  const [q, setQ] = useState("3");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; const f = new FormData(form);
    const body: Record<string, unknown> = { sleepDate: String(f.get("date")), quality: Number(q), source: "manual", notes: String(f.get("notes") || "") || null };
    if (mode === "times") {
      const b = String(f.get("bed")), w = String(f.get("wake"));
      if (!b || !w) { void save.run(async () => { throw new Error("Enter both bedtime and wake time."); }); return; }
      body.bedtime = new Date(b).toISOString(); body.wakeTime = new Date(w).toISOString();
    } else {
      const h = num(f.get("hours")); if (h == null) { void save.run(async () => { throw new Error("Enter your sleep duration."); }); return; }
      body.durationMin = Math.round(h * 60);
    }
    void save.run(async () => { await post("/api/sleep", body); form.reset(); await reload(); }, "Saved.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Sleep" subtitle="Log last night's sleep. Quality is how rested you felt." />
      <form onSubmit={submit} className="space-y-4">
        <Card title="Last night">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date you woke up"><Input type="date" name="date" defaultValue={d} max={d} required /></Field>
            <div className="self-end"><Segmented label="Entry method" value={mode} onChange={setMode} options={[{ value: "times", label: "Bed and wake time" }, { value: "duration", label: "Hours slept" }]} /></div>
            {mode === "times" ? (<><Field label="Bedtime"><Input type="datetime-local" name="bed" /></Field><Field label="Wake time"><Input type="datetime-local" name="wake" /></Field></>)
              : <Field label="Hours slept"><Input type="number" inputMode="decimal" name="hours" step="0.25" min="0.25" max="20" /></Field>}
          </div>
          <div className="mt-3"><div className="mb-1 text-[0.9375rem] font-medium">How rested did you feel?</div>
            <Segmented label="Sleep quality" value={q} onChange={setQ} options={[{ value: "1", label: "1 Poor" }, { value: "2", label: "2" }, { value: "3", label: "3 OK" }, { value: "4", label: "4" }, { value: "5", label: "5 Great" }]} /></div>
          <div className="mt-3"><Field label="Notes"><Input name="notes" maxLength={500} /></Field></div>
        </Card>
        {save.error && <Banner tone="bad" title="Not saved">{save.error}</Banner>}
        {save.notice && <Banner tone="good">{save.notice}</Banner>}
        <Button type="submit" className="w-full" disabled={save.saving}>Save sleep</Button>
      </form>
      <Card title="Last 14 days">
        {(data?.items.length ?? 0) === 0 ? <EmptyState title="No sleep logged" body="Your sleep entries and durations appear here." /> : (
          <ul className="divide-y divide-sep">{[...data!.items].reverse().map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-2 py-2"><span><span className="font-semibold">{s.sleepDate}</span> &middot; {hm(s.durationMin)}{s.quality ? `, quality ${s.quality} of 5` : ""}</span>
              <Button variant="plain" aria-label={`Delete sleep entry for ${s.sleepDate}`} onClick={() => save.run(async () => { await api(`/api/sleep/${s.id}`, { method: "DELETE" }); await reload(); })}>Delete</Button></li>
          ))}</ul>
        )}
      </Card>
    </div>
  );
}
