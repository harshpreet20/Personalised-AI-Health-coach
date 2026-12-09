"use client";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, fmt, post, today, useApi } from "@/lib/client/api";
import { num, showVolume, toMl, volumeLabel, type Units } from "@/lib/client/units";

export default function Hydration() {
  const d = today();
  const { data, reload } = useApi<{ items: any[] }>(`/api/water?from=${d}&to=${d}`);
  const { data: prof } = useApi<{ profile: any }>("/api/profile");
  const save = useSave();
  const u: Units = prof?.profile?.unitSystem ?? "metric";
  const target = prof?.profile?.waterTargetMl as number | undefined;
  const items = data?.items ?? [];
  const total = items.reduce((t, x) => t + x.amountMl, 0);
  const quick = u === "metric" ? [150, 250, 500] : [5, 8, 16];
  const add = (amount: number) => save.run(async () => { await post("/api/water", { loggedDate: d, amountMl: toMl(amount, u) }); await reload(); });
  const pct = target ? Math.min(100, Math.round((total / target) * 100)) : null;

  return (
    <div className="space-y-4">
      <PageHeader title="Hydration" subtitle="Water and other drinks you log today." />
      <Card title="Today">
        <div className="text-4xl font-bold tabular-nums">{fmt(showVolume(total, u))}<span className="ml-1 text-lg font-medium text-label2">{volumeLabel(u)}</span></div>
        {pct != null ? (
          <>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-card2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to water target"><div className="h-full rounded-full bg-accentsolid" style={{ width: `${pct}%` }} /></div>
            <p className="mt-1 text-[0.9375rem] text-label2">{pct}% of your {fmt(showVolume(target, u))} {volumeLabel(u)} target.</p>
          </>
        ) : <p className="mt-1 text-[0.9375rem] text-label2">Set a water target in Profile to track progress. Needs vary by person, climate, and health conditions.</p>}
      </Card>
      <Card title="Add water">
        <div className="grid grid-cols-3 gap-2">{quick.map((q) => <Button key={q} variant="secondary" disabled={save.saving} onClick={() => add(q)}>+{q} {volumeLabel(u)}</Button>)}</div>
        <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const v = num(f.get("custom")); if (v) { void add(v); e.currentTarget.reset(); } }}>
          <div className="flex-1"><Field label={`Custom amount (${volumeLabel(u)})`}><Input name="custom" type="number" inputMode="decimal" min="1" /></Field></div>
          <Button type="submit" disabled={save.saving}>Add</Button>
        </form>
        {save.error && <div className="mt-3"><Banner tone="bad" title="Not saved">{save.error}</Banner></div>}
      </Card>
      <Card title="Today's entries">
        {items.length === 0 ? <EmptyState title="No water logged today" body="Tap a quick amount above to log your first drink." /> : (
          <ul className="divide-y divide-sep">{[...items].reverse().map((x) => (
            <li key={x.id} className="flex items-center justify-between py-2"><span className="tabular-nums">{fmt(showVolume(x.amountMl, u))} {volumeLabel(u)}</span>
              <Button variant="plain" aria-label="Delete this water entry" onClick={() => save.run(async () => { await api(`/api/water/${x.id}`, { method: "DELETE" }); await reload(); })}>Delete</Button></li>
          ))}</ul>
        )}
      </Card>
    </div>
  );
}
