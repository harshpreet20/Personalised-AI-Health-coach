"use client";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, EmptyState, PageHeader, Segmented, Skeleton } from "@/components/ui";
import { fmt, useApi } from "@/lib/client/api";
import { showVolume, showWeight, volumeLabel, weightLabel, type Units } from "@/lib/client/units";

function Chart({ title, unit, data, dataKey, kind = "line", color, target, summary }: { title: string; unit: string; data: any[]; dataKey: string; kind?: "line" | "bar"; color: string; target?: number | null; summary: string }) {
  const has = data.some((d) => d[dataKey] != null);
  const axis = { stroke: "var(--label2)", fontSize: 12, tickLine: false, axisLine: false } as const;
  return (
    <Card title={title}>
      {!has ? <EmptyState title="No data in this range" body="Log some entries and this chart fills in. Missing days stay blank, they are never counted as zero." /> : (
        <>
          <p className="sr-only">{summary}</p>
          <div className="h-52 w-full" role="img" aria-label={`${title} chart. ${summary}`}>
            <ResponsiveContainer width="100%" height="100%">
              {kind === "line" ? (
                <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                  <CartesianGrid stroke="var(--sep)" vertical={false} />
                  <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={24} />
                  <YAxis {...axis} domain={["auto", "auto"]} width={44} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--sep)", borderRadius: 12, color: "var(--label)" }} formatter={(v) => [`${v} ${unit}`, title]} />
                  {target ? <ReferenceLine y={target} stroke="var(--label2)" strokeDasharray="4 4" /> : null}
                  <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color }} connectNulls={false} isAnimationActive={false} />
                </LineChart>
              ) : (
                <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                  <CartesianGrid stroke="var(--sep)" vertical={false} />
                  <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={24} />
                  <YAxis {...axis} width={44} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--sep)", borderRadius: 12, color: "var(--label)" }} formatter={(v) => [`${v} ${unit}`, title]} cursor={{ fill: "var(--card-2)" }} />
                  {target ? <ReferenceLine y={target} stroke="var(--label2)" strokeDasharray="4 4" /> : null}
                  <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
          {target ? <p className="mt-1 text-[0.8125rem] text-label2">Dashed line is your target ({fmt(target)} {unit}).</p> : null}
        </>
      )}
    </Card>
  );
}

export default function Trends() {
  const { data: d, loading } = useApi<any>("/api/dashboard");
  const [win, setWin] = useState<"7" | "30">("30");
  if (loading || !d) return <div className="space-y-3"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-64" /></div>;
  const u: Units = d.profile?.unitSystem ?? "metric";
  const rows = d.rows.slice(-Number(win)).map((r: any) => ({
    label: r.date.slice(5), weight: showWeight(r.weightKg, u), kcal: r.nutrition ? Math.round(r.nutrition.kcal) : null, protein: r.nutrition ? Math.round(r.nutrition.proteinG) : null,
    water: showVolume(r.waterMl, u), steps: r.steps, sleep: r.sleepMin != null ? Math.round((r.sleepMin / 60) * 10) / 10 : null, bmi: r.bmi,
  }));
  const p = d.profile;
  const n = (k: string) => rows.filter((r: any) => r[k] != null).length;

  return (
    <div className="space-y-4">
      <PageHeader title="Trends" subtitle="Patterns matter more than any single reading." />
      <Segmented label="Range" value={win} onChange={setWin} options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }]} />
      <Chart title="Weight" unit={weightLabel(u)} data={rows} dataKey="weight" color="var(--chart-1)" summary={`${n("weight")} weigh-ins in range.`} />
      <Chart title="BMI" unit="" data={rows} dataKey="bmi" color="var(--chart-4)" summary={`${n("bmi")} days with BMI.`} />
      <Chart title="Calories" unit="kcal" data={rows} dataKey="kcal" kind="bar" color="var(--chart-3)" target={p?.calorieTargetKcal} summary={`${n("kcal")} days with meals logged.`} />
      <Chart title="Protein" unit="g" data={rows} dataKey="protein" kind="bar" color="var(--chart-5)" summary={`${n("protein")} days with protein logged.`} />
      <Chart title="Steps" unit="steps" data={rows} dataKey="steps" kind="bar" color="var(--chart-2)" target={p?.stepsTarget} summary={`${n("steps")} days with steps logged.`} />
      <Chart title="Hydration" unit={volumeLabel(u)} data={rows} dataKey="water" kind="bar" color="var(--chart-1)" target={p?.waterTargetMl ? showVolume(p.waterTargetMl, u) : null} summary={`${n("water")} days with water logged.`} />
      <Chart title="Sleep" unit="h" data={rows} dataKey="sleep" kind="bar" color="var(--chart-4)" target={p?.sleepTargetMin ? p.sleepTargetMin / 60 : null} summary={`${n("sleep")} nights logged.`} />
    </div>
  );
}
