"use client";
import { useState } from "react";
import { Banner, Button, Card, EmptyState, PageHeader, Segmented } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { fmt, hm, post, useApi } from "@/lib/client/api";

export default function Reports() {
  const { data, reload } = useApi<{ items: any[] }>("/api/reports");
  const save = useSave();
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");

  return (
    <div className="space-y-4">
      <PageHeader title="Reports" subtitle="Daily, weekly, and monthly summaries of what you logged." />
      <Card title="Generate">
        <Segmented label="Period" value={period} onChange={setPeriod} options={[{ value: "daily", label: "Today" }, { value: "weekly", label: "This week" }, { value: "monthly", label: "This month" }]} />
        <Button className="mt-3 w-full" disabled={save.saving} onClick={() => save.run(async () => { await post("/api/reports", { period }); await reload(); }, "Report generated.")}>{save.saving ? "Generating..." : "Generate report"}</Button>
        {save.error && <div className="mt-3"><Banner tone="bad" title="Failed">{save.error}</Banner></div>}
      </Card>
      {(data?.items.length ?? 0) === 0 ? <EmptyState title="No reports yet" body="Generate one above. Reports only summarize logged data and list what is missing." /> :
        data!.items.map((r) => {
          const s = r.metrics.summary; const w = r.metrics.wellness;
          return (
            <Card key={r.id} title={`${r.period[0].toUpperCase()}${r.period.slice(1)} report: ${r.periodStart}${r.periodEnd !== r.periodStart ? ` to ${r.periodEnd}` : ""}`}>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.9375rem] sm:grid-cols-3">
                <div><dt className="text-label2">Avg calories</dt><dd className="font-semibold tabular-nums">{s.avg.kcal != null ? `${fmt(s.avg.kcal)} kcal` : "No data"}</dd></div>
                <div><dt className="text-label2">Avg protein</dt><dd className="font-semibold tabular-nums">{s.avg.proteinG != null ? `${fmt(s.avg.proteinG)} g` : "No data"}</dd></div>
                <div><dt className="text-label2">Avg water</dt><dd className="font-semibold tabular-nums">{s.avg.waterMl != null ? `${fmt(s.avg.waterMl)} ml` : "No data"}</dd></div>
                <div><dt className="text-label2">Avg steps</dt><dd className="font-semibold tabular-nums">{s.avg.steps != null ? fmt(s.avg.steps) : "No data"}</dd></div>
                <div><dt className="text-label2">Avg sleep</dt><dd className="font-semibold">{s.avg.sleepMin != null ? hm(s.avg.sleepMin) : "No data"}</dd></div>
                <div><dt className="text-label2">Weight change</dt><dd className="font-semibold tabular-nums">{s.weightChangeKg != null ? `${s.weightChangeKg} kg` : "Needs 2+ weigh-ins"}</dd></div>
                <div><dt className="text-label2">Workout minutes</dt><dd className="font-semibold tabular-nums">{s.totalExerciseMin}</dd></div>
                <div><dt className="text-label2">Wellness score</dt><dd className="font-semibold tabular-nums">{w.score ?? "Not enough data"}</dd></div>
              </dl>
              {r.dataGaps.length > 0 && <div className="mt-3"><Banner tone="warn" title="Gaps in your data"><ul className="mt-1 list-disc pl-5">{r.dataGaps.map((g: string) => <li key={g}>{g}</li>)}</ul></Banner></div>}
              {r.narrative && <div className="mt-3 rounded-xl bg-card2 p-3 text-[0.9375rem]"><p className="whitespace-pre-wrap">{r.narrative}</p><p className="mt-2 text-[0.8125rem] text-label2">AI-written summary ({r.provider}). Wellness guidance, not medical advice.</p></div>}
              <p className="mt-3 text-[0.8125rem] text-label2">Numbers are computed directly from your logs. Days with no data are not counted as zero.</p>
            </Card>
          );
        })}
    </div>
  );
}
