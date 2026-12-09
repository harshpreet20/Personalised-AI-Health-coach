"use client";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader, Select } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, useApi } from "@/lib/client/api";

const TYPES: Record<string, string> = { lab_report: "Lab report", imaging: "Imaging", prescription: "Prescription", discharge_summary: "Discharge summary", other: "Other" };

export default function Documents() {
  const { data, reload } = useApi<{ items: any[] }>("/api/documents");
  const save = useSave();

  function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    const file = f.get("file");
    if (!(file instanceof File) || file.size === 0) { void save.run(async () => { throw new Error("Choose a file to upload."); }); return; }
    if (file.size > 10 * 1024 * 1024) { void save.run(async () => { throw new Error("That file is larger than 10 MB."); }); return; }
    void save.run(async () => { await api("/api/documents", { method: "POST", body: f }); form.reset(); await reload(); }, "Uploaded.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Documents" subtitle="Keep your medical reports in one private place." />
      <Banner tone="info" title="Private storage">Files are stored privately and only you can open them. The coach does not read uploaded documents in this version.</Banner>
      <form onSubmit={upload}>
        <Card title="Upload a report">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><Input name="title" required maxLength={120} /></Field>
            <Field label="Type"><Select name="docType" defaultValue="lab_report">{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
            <Field label="Report date"><Input type="date" name="docDate" /></Field>
            <Field label="File" hint="PDF, JPEG, or PNG. Up to 10 MB."><Input type="file" name="file" accept="application/pdf,image/jpeg,image/png" required className="py-2" /></Field>
          </div>
          {save.error && <div className="mt-3"><Banner tone="bad" title="Not uploaded">{save.error}</Banner></div>}
          {save.notice && <div className="mt-3"><Banner tone="good">{save.notice}</Banner></div>}
          <Button type="submit" disabled={save.saving} className="mt-3 w-full">{save.saving ? "Uploading..." : "Upload"}</Button>
        </Card>
      </form>
      <Card title="Your documents">
        {(data?.items.length ?? 0) === 0 ? <EmptyState title="No documents yet" body="Uploaded reports will be listed here." /> : (
          <ul className="divide-y divide-sep">{data!.items.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-2 py-3"><div><div className="font-semibold">{d.title}</div><div className="text-[0.9375rem] text-label2">{TYPES[d.docType]}{d.docDate ? `, ${d.docDate}` : ""} &middot; {(d.sizeBytes / 1024).toFixed(0)} KB</div></div>
              <div className="flex"><a href={`/api/documents/${d.id}`} download><Button variant="plain" aria-label={`Download ${d.title}`}>Download</Button></a>
                <Button variant="plain" aria-label={`Delete ${d.title}`} onClick={() => { if (confirm(`Delete "${d.title}"? This cannot be undone.`)) void save.run(async () => { await api(`/api/documents/${d.id}`, { method: "DELETE" }); await reload(); }); }}>Delete</Button></div></li>
          ))}</ul>
        )}
      </Card>
    </div>
  );
}
