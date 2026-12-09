"use client";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader, Select, SourceBadge } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, fmt, post, today, useApi } from "@/lib/client/api";
import { num } from "@/lib/client/units";
import { addDays } from "@/lib/health/dates";

export default function Activity() {
  const d = today();
  const range = `from=${addDays(d, -13)}&to=${d}`;
  const act = useApi<{ items: any[] }>(`/api/activity?${range}`);
  const ex = useApi<{ items: any[] }>(`/api/exercise?${range}`);
  const save = useSave();
  const todayAct = act.data?.items.find((x) => x.activityDate === d);

  function saveDay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void save.run(async () => { await post("/api/activity", { activityDate: String(f.get("date")), steps: num(f.get("steps")) ?? null, caloriesBurnedKcal: num(f.get("cal")) ?? null, source: f.get("source") }, "PUT"); await act.reload(); }, "Saved.");
  }
  function addExercise(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; const f = new FormData(form);
    void save.run(async () => {
      await post("/api/exercise", { sessionDate: String(f.get("date")), exerciseType: String(f.get("type")), durationMin: num(f.get("min")), intensity: String(f.get("intensity") || "") || null, caloriesBurnedKcal: num(f.get("cal")) ?? null, source: f.get("source"), notes: String(f.get("notes") || "") || null });
      form.reset(); await ex.reload();
    }, "Workout saved.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Activity" subtitle="Steps, calories burned, and workouts. Calories burned from devices are estimates." />
      <form onSubmit={saveDay}>
        <Card title="Daily totals">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date"><Input type="date" name="date" defaultValue={d} max={d} required /></Field>
            <Field label="Source"><Select name="source" defaultValue="device_estimate"><option value="device_estimate">Device or app estimate</option><option value="manual">Entered by me</option></Select></Field>
            <Field label="Steps"><Input key={todayAct?.id ?? "n"} type="number" inputMode="numeric" name="steps" min="0" max="200000" defaultValue={todayAct?.steps ?? ""} /></Field>
            <Field label="Calories burned (kcal)"><Input key={`c${todayAct?.id ?? "n"}`} type="number" inputMode="numeric" name="cal" min="0" max="20000" defaultValue={todayAct?.caloriesBurnedKcal ?? ""} /></Field>
          </div>
          <Button type="submit" className="mt-3 w-full" disabled={save.saving}>Save daily totals</Button>
        </Card>
      </form>
      <form onSubmit={addExercise}>
        <Card title="Log a workout">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date"><Input type="date" name="date" defaultValue={d} max={d} required /></Field>
            <Field label="Type"><Input name="type" placeholder="Running, cycling, strength" maxLength={60} required /></Field>
            <Field label="Duration (minutes)"><Input type="number" inputMode="numeric" name="min" min="1" max="1440" required /></Field>
            <Field label="Intensity"><Select name="intensity" defaultValue=""><option value="">Not set</option><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option></Select></Field>
            <Field label="Calories burned (kcal)" hint="Optional. Estimates vary a lot between devices."><Input type="number" inputMode="numeric" name="cal" min="0" max="10000" /></Field>
            <Field label="Source"><Select name="source" defaultValue="manual"><option value="manual">Entered by me</option><option value="device_estimate">Device estimate</option></Select></Field>
            <div className="sm:col-span-2"><Field label="Notes"><Input name="notes" maxLength={500} /></Field></div>
          </div>
          <Button type="submit" className="mt-3 w-full" disabled={save.saving}>Save workout</Button>
        </Card>
      </form>
      {save.error && <Banner tone="bad" title="Not saved">{save.error}</Banner>}
      {save.notice && <Banner tone="good">{save.notice}</Banner>}
      <Card title="Last 14 days">
        {(act.data?.items.length ?? 0) + (ex.data?.items.length ?? 0) === 0 ? <EmptyState title="No activity yet" body="Daily totals and workouts you log appear here." /> : (
          <ul className="divide-y divide-sep">
            {[...(act.data?.items ?? [])].reverse().map((a) => <li key={a.id} className="py-2"><span className="font-semibold">{a.activityDate}</span> &middot; {a.steps != null ? `${fmt(a.steps)} steps` : ""}{a.steps != null && a.caloriesBurnedKcal != null ? ", " : ""}{a.caloriesBurnedKcal != null ? `${fmt(a.caloriesBurnedKcal)} kcal burned` : ""} <SourceBadge source={a.source} /></li>)}
            {[...(ex.data?.items ?? [])].reverse().map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-2"><span><span className="font-semibold">{s.sessionDate}</span> &middot; {s.exerciseType}, {s.durationMin} min{s.intensity ? `, ${s.intensity} intensity` : ""}{s.caloriesBurnedKcal != null ? `, ${s.caloriesBurnedKcal} kcal` : ""}</span>
                <Button variant="plain" aria-label={`Delete ${s.exerciseType} on ${s.sessionDate}`} onClick={() => save.run(async () => { await api(`/api/exercise/${s.id}`, { method: "DELETE" }); await ex.reload(); })}>Delete</Button></li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
