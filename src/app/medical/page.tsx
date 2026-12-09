"use client";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader, Select } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, post, useApi } from "@/lib/client/api";

export default function Medical() {
  const cond = useApi<{ items: any[] }>("/api/conditions");
  const meds = useApi<{ items: any[] }>("/api/medications");
  const save = useSave();
  const v = (f: FormData, k: string) => String(f.get(k) || "").trim() || null;

  function addCondition(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    void save.run(async () => { await post("/api/conditions", { name: v(f, "name"), status: f.get("status"), onsetDate: v(f, "onset"), notes: v(f, "notes") }); form.reset(); await cond.reload(); }, "Condition added.");
  }
  function addMed(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    void save.run(async () => { await post("/api/medications", { name: v(f, "name"), dose: v(f, "dose"), frequency: v(f, "freq"), startDate: v(f, "start"), notes: v(f, "notes"), active: true }); form.reset(); await meds.reload(); }, "Medication added.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Medical" subtitle="Your history helps the coach stay careful. It never changes medication advice." />
      <Banner tone="info">This is your own record, entered by you. It is not reviewed by a clinician. Never change a medication based on this app.</Banner>
      {save.error && <Banner tone="bad" title="Not saved">{save.error}</Banner>}
      {save.notice && <Banner tone="good">{save.notice}</Banner>}

      <Card title="Conditions and history">
        {(cond.data?.items.length ?? 0) === 0 ? <EmptyState title="No conditions recorded" body="Add conditions you want considered, for example hypertension or an allergy." /> : (
          <ul className="divide-y divide-sep">{cond.data!.items.map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-2 py-2"><div><div className="font-semibold">{c.name} <span className="text-[0.8125rem] font-normal text-label2">({c.status})</span></div>{(c.onsetDate || c.notes) && <div className="text-[0.9375rem] text-label2">{c.onsetDate && `Since ${c.onsetDate}. `}{c.notes}</div>}</div>
              <Button variant="plain" aria-label={`Delete ${c.name}`} onClick={() => save.run(async () => { await api(`/api/conditions/${c.id}`, { method: "DELETE" }); await cond.reload(); })}>Delete</Button></li>
          ))}</ul>
        )}
        <form onSubmit={addCondition} className="mt-4 grid gap-3 border-t border-sep pt-4 sm:grid-cols-2">
          <Field label="Condition"><Input name="name" required maxLength={120} /></Field>
          <Field label="Status"><Select name="status" defaultValue="active"><option value="active">Active</option><option value="managed">Managed</option><option value="resolved">Resolved</option></Select></Field>
          <Field label="Since"><Input type="date" name="onset" /></Field>
          <Field label="Notes"><Input name="notes" maxLength={1000} /></Field>
          <Button type="submit" disabled={save.saving} className="sm:col-span-2">Add condition</Button>
        </form>
      </Card>

      <Card title="Medications">
        {(meds.data?.items.length ?? 0) === 0 ? <EmptyState title="No medications recorded" body="Record what you take so the coach can remind you to check with your clinician." /> : (
          <ul className="divide-y divide-sep">{meds.data!.items.map((m) => (
            <li key={m.id} className="flex items-start justify-between gap-2 py-2"><div><div className="font-semibold">{m.name} {!m.active && <span className="text-[0.8125rem] font-normal text-label2">(not active)</span>}</div><div className="text-[0.9375rem] text-label2">{[m.dose, m.frequency].filter(Boolean).join(", ")}</div></div>
              <div className="flex"><Button variant="plain" onClick={() => save.run(async () => { await post(`/api/medications/${m.id}`, { active: !m.active }, "PATCH"); await meds.reload(); })}>{m.active ? "Mark stopped" : "Mark active"}</Button>
                <Button variant="plain" aria-label={`Delete ${m.name}`} onClick={() => save.run(async () => { await api(`/api/medications/${m.id}`, { method: "DELETE" }); await meds.reload(); })}>Delete</Button></div></li>
          ))}</ul>
        )}
        <form onSubmit={addMed} className="mt-4 grid gap-3 border-t border-sep pt-4 sm:grid-cols-2">
          <Field label="Medication"><Input name="name" required maxLength={120} /></Field>
          <Field label="Dose"><Input name="dose" maxLength={60} placeholder="As on your label" /></Field>
          <Field label="How often"><Input name="freq" maxLength={80} /></Field>
          <Field label="Started"><Input type="date" name="start" /></Field>
          <div className="sm:col-span-2"><Field label="Notes"><Input name="notes" maxLength={500} /></Field></div>
          <Button type="submit" disabled={save.saving} className="sm:col-span-2">Add medication</Button>
        </form>
      </Card>
    </div>
  );
}
