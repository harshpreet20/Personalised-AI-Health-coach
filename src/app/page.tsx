"use client";
import Link from "next/link";
import { Banner, Button, Card, EmptyState, PageHeader, Skeleton, Stat } from "@/components/ui";
import { fmt, hm, useApi } from "@/lib/client/api";
import { showVolume, showWeight, volumeLabel, weightLabel, type Units } from "@/lib/client/units";

export default function Today() {
  const { data: d, error, loading } = useApi<any>("/api/dashboard");
  if (loading) return <div className="space-y-3"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;
  if (error) return <Banner tone="bad" title="Could not load your dashboard">{error.message}</Banner>;
  const u: Units = d.profile?.unitSystem ?? "metric";
  const t = d.todaySummary;
  const needsSetup = !d.profile?.disclaimerAcceptedAt;
  const nothingLogged = !t || (t.weightKg == null && !t.nutrition && t.waterMl == null && t.steps == null && t.sleepMin == null);

  return (
    <div className="space-y-4">
      <PageHeader title="Today" subtitle={new Date(d.today + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} />
      {needsSetup && <Banner tone="info" title="Finish setup">Add your profile and accept the health disclaimer to unlock derived metrics and the coach. <Link href="/profile" className="font-semibold text-accent underline">Open profile</Link></Banner>}

      <Card title="Today so far">
        {nothingLogged ? (
          <EmptyState title="Nothing logged today" body="Log a weigh-in, a meal, water, steps, or sleep. Nothing here is estimated for you." action={<Link href="/log"><Button>Start logging</Button></Link>} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Weight" value={t.weightKg != null ? fmt(showWeight(t.weightKg, u), 1) : "Not logged"} unit={t.weightKg != null ? weightLabel(u) : undefined} />
            <Stat label="Calories" value={t.nutrition ? fmt(t.nutrition.kcal) : "Not logged"} unit={t.nutrition ? "kcal" : undefined} note={d.profile?.calorieTargetKcal ? `Target ${fmt(d.profile.calorieTargetKcal)}` : undefined} />
            <Stat label="Water" value={t.waterMl != null ? fmt(showVolume(t.waterMl, u)) : "Not logged"} unit={t.waterMl != null ? volumeLabel(u) : undefined} note={d.profile?.waterTargetMl ? `Target ${fmt(showVolume(d.profile.waterTargetMl, u))}` : undefined} />
            <Stat label="Steps" value={fmt(t.steps)} note={d.profile?.stepsTarget ? `Target ${fmt(d.profile.stepsTarget)}` : undefined} />
            <Stat label="Sleep (last night)" value={hm(t.sleepMin)} />
            <Stat label="Protein" value={t.nutrition ? fmt(t.nutrition.proteinG) : "Not logged"} unit={t.nutrition ? "g" : undefined} />
          </div>
        )}
      </Card>

      <Card title="Wellness score">
        {d.wellness.score == null ? (
          <p className="text-label2">{d.wellness.note} {d.wellness.missing.length > 0 && <>Missing: {d.wellness.missing.join(", ")}.</>}</p>
        ) : (
          <>
            <div className="flex items-baseline gap-2"><span className="text-5xl font-bold tabular-nums">{d.wellness.score}</span><span className="text-label2">out of 100, last 7 completed days</span></div>
            <ul className="mt-3 space-y-2">
              {d.wellness.components.map((c: any) => (
                <li key={c.key}>
                  <div className="flex justify-between text-[0.9375rem]"><span>{c.label}</span><span className="tabular-nums">{c.score}</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-card2" role="presentation"><div className="h-full rounded-full bg-accentsolid" style={{ width: `${c.score}%` }} /></div>
                  <div className="mt-0.5 text-[0.8125rem] text-label2">{c.detail}</div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.8125rem] text-label2">{d.wellness.note}</p>
          </>
        )}
      </Card>

      {d.bmi && (
        <Card title="Body mass index">
          <div className="flex items-baseline gap-2"><span className="text-3xl font-bold tabular-nums">{d.bmi.value}</span><span className="text-label2">{d.bmi.category.replace(/_/g, " ")}</span></div>
          <p className="mt-1 text-[0.8125rem] text-label2">{d.bmi.note} Based on your latest weight ({fmt(showWeight(d.latestWeight.kg, u), 1)} {weightLabel(u)} on {d.latestWeight.date}).</p>
        </Card>
      )}
      {d.estimates.bmrFormulaKcal != null && (
        <Card title="Energy estimate">
          <Stat label="Resting energy (formula)" value={fmt(d.estimates.bmrFormulaKcal)} unit="kcal/day" note={d.estimates.tdeeKcal ? `About ${fmt(d.estimates.tdeeKcal)} kcal/day with your activity level` : undefined} />
          <p className="mt-2 text-[0.8125rem] text-label2">{d.estimates.note}</p>
        </Card>
      )}
    </div>
  );
}
