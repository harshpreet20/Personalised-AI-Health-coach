"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Banner, Button, Card, EmptyState, PageHeader, Textarea } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { post, useApi } from "@/lib/client/api";

const SUGGESTIONS = ["How has my sleep looked this week?", "Am I drinking enough water compared with my target?", "Summarize my last 30 days.", "What data am I missing for better guidance?"];

export default function Coach() {
  const { data, reload } = useApi<{ conversationId: string | null; messages: any[]; provider: string }>("/api/coach");
  const prof = useApi<{ profile: any }>("/api/profile");
  const save = useSave();
  const [text, setText] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [data?.messages.length, pending]);
  const accepted = Boolean(prof.data?.profile?.disclaimerAcceptedAt);

  function send(msg: string) {
    if (!msg.trim() || save.saving) return;
    setPending(msg); setText("");
    void save.run(async () => { await post("/api/coach", { message: msg, conversationId: data?.conversationId ?? undefined }); await reload(); }).finally(() => setPending(null));
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Coach" subtitle="Ask about your own logged data." />
      <Banner tone="info" title="Not medical advice">The coach only uses data you logged, says when something is missing, and cannot diagnose or change medications. For emergencies call your local emergency number.</Banner>
      {data?.provider === "mock" && <Banner tone="warn" title="Sample mode">No AI provider is connected. Replies are generated from fixed templates over your data, not by an AI model.</Banner>}
      {prof.data && !accepted && <Banner tone="warn" title="Setup needed">Accept the health disclaimer in <Link href="/profile" className="font-semibold text-accent underline">Profile</Link> to use the coach.</Banner>}

      <Card>
        <div className="space-y-3" aria-live="polite">
          {(data?.messages.length ?? 0) === 0 && !pending && <EmptyState title="Ask your first question" body="The more you log, the more specific the answers can be." />}
          {data?.messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "ml-8 rounded-2xl bg-accentsolid p-3 text-white" : "mr-8 rounded-2xl bg-card2 p-3"}>
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.role === "assistant" && (m.citedFields?.length > 0 || m.dataGaps?.length > 0 || m.safetyLevel !== "normal") && (
                <div className="mt-2 border-t border-sep pt-2 text-[0.8125rem] text-label2">
                  {m.safetyLevel && m.safetyLevel !== "normal" && <div>Safety level: {m.safetyLevel}</div>}
                  {m.citedFields?.length > 0 && <div>Based on: {m.citedFields.join(", ")}</div>}
                  {m.dataGaps?.length > 0 && <div>Not available: {m.dataGaps.join(", ")}</div>}
                </div>
              )}
            </div>
          ))}
          {pending && <><div className="ml-8 rounded-2xl bg-accentsolid p-3 text-white">{pending}</div><div className="mr-8 rounded-2xl bg-card2 p-3 text-label2">Thinking...</div></>}
          <div ref={end} />
        </div>
      </Card>
      {save.error && <Banner tone="bad" title="Could not send">{save.error}</Banner>}
      <div className="flex flex-wrap gap-2">{SUGGESTIONS.map((s) => <Button key={s} variant="secondary" className="text-[0.9375rem]" disabled={!accepted || save.saving} onClick={() => send(s)}>{s}</Button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-end gap-2">
        <div className="flex-1"><Textarea aria-label="Your question" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Ask about your data" className="!min-h-12" /></div>
        <Button type="submit" disabled={!accepted || save.saving || !text.trim()}>Send</Button>
      </form>
    </div>
  );
}
