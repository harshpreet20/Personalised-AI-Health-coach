"use client";
import { useState } from "react";
import { Banner, Button, Card, EmptyState, Field, Input, PageHeader, Segmented, Select, SourceBadge } from "@/components/ui";
import { useSave } from "@/components/useSave";
import { api, fmt, post, today, useApi } from "@/lib/client/api";
import { num } from "@/lib/client/units";
import { macroSplit, sumMeals } from "@/lib/health/calc";

type MealType = "breakfast" | "lunch" | "dinner" | "snack" | "beverage";
const TYPES: { value: MealType; label: string }[] = [{ value: "breakfast", label: "Breakfast" }, { value: "lunch", label: "Lunch" }, { value: "dinner", label: "Dinner" }, { value: "snack", label: "Snack" }, { value: "beverage", label: "Drink" }];
const blank = () => ({ key: Math.random().toString(36).slice(2), name: "", quantity: "", unit: "g", kcal: "", protein: "", carbs: "", fat: "", fiber: "" });

export default function Nutrition() {
  const [date, setDate] = useState(today());
  const [type, setType] = useState<MealType>("breakfast");
  const [rows, setRows] = useState([blank()]);
  const { data, reload } = useApi<{ items: any[] }>(`/api/meals?from=${date}&to=${date}`);
  const { data: prof } = useApi<{ profile: any }>("/api/profile");
  const save = useSave();
  const meals = data?.items ?? [];
  const totals = sumMeals(meals);
  const split = macroSplit(totals);
  const target = prof?.profile?.calorieTargetKcal;
  const set = (i: number, k: string, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const items = rows.filter((r) => r.name.trim()).map((r) => ({
      name: r.name.trim(), quantity: num(r.quantity) ?? null, unit: r.unit || null, kcal: num(r.kcal) ?? null, proteinG: num(r.protein) ?? null,
      carbsG: num(r.carbs) ?? null, fatG: num(r.fat) ?? null, fiberG: num(r.fiber) ?? null, source: "manual", verified: false,
    }));
    if (!items.length) { void save.run(async () => { throw new Error("Add at least one food item with a name."); }); return; }
    void save.run(async () => { await post("/api/meals", { eatenDate: date, mealType: type, items }); setRows([blank()]); await reload(); }, "Meal saved.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Nutrition" subtitle="Log what you eat. Values are exactly what you enter, nothing is guessed." />
      <Card title="Day summary" action={<Input type="date" aria-label="Date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className="w-auto" />}>
        {meals.length === 0 ? <p className="text-label2">No meals logged for this day.</p> : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div><div className="text-[0.8125rem] text-label2">Calories</div><div className="text-2xl font-semibold tabular-nums">{fmt(totals.kcal)}{target ? <span className="text-[0.9375rem] font-medium text-label2"> / {fmt(target)}</span> : null}</div></div>
              <div><div className="text-[0.8125rem] text-label2">Protein</div><div className="text-2xl font-semibold tabular-nums">{fmt(totals.proteinG)} g</div></div>
              <div><div className="text-[0.8125rem] text-label2">Carbs</div><div className="text-2xl font-semibold tabular-nums">{fmt(totals.carbsG)} g</div></div>
              <div><div className="text-[0.8125rem] text-label2">Fat</div><div className="text-2xl font-semibold tabular-nums">{fmt(totals.fatG)} g</div></div>
            </div>
            {split && <p className="mt-2 text-[0.9375rem] text-label2">Energy split: protein {split.proteinPct}%, carbs {split.carbsPct}%, fat {split.fatPct}%.</p>}
            {totals.incompleteItems > 0 && <div className="mt-3"><Banner tone="warn">{totals.incompleteItems} item(s) have no calories entered, so the total is understated.</Banner></div>}
            {!target && <p className="mt-2 text-[0.8125rem] text-label2">Set a calorie target in Profile to compare.</p>}
          </>
        )}
      </Card>

      <form onSubmit={submit} className="space-y-3">
        <Card title="Add a meal">
          <Segmented label="Meal type" value={type} onChange={setType} options={TYPES} />
          <div className="mt-3 space-y-4">
            {rows.map((r, i) => (
              <fieldset key={r.key} className="rounded-xl border border-sep p-3">
                <legend className="px-1 text-[0.8125rem] text-label2">Item {i + 1}</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-3"><Field label="Food or drink"><Input value={r.name} onChange={(e) => set(i, "name", e.target.value)} maxLength={120} /></Field></div>
                  <Field label="Amount"><Input type="number" inputMode="decimal" min="0" value={r.quantity} onChange={(e) => set(i, "quantity", e.target.value)} /></Field>
                  <Field label="Unit"><Select value={r.unit} onChange={(e) => set(i, "unit", e.target.value)}><option>g</option><option>ml</option><option>piece</option><option>cup</option><option>tbsp</option><option>serving</option></Select></Field>
                  <Field label="Calories (kcal)"><Input type="number" inputMode="decimal" min="0" value={r.kcal} onChange={(e) => set(i, "kcal", e.target.value)} /></Field>
                  <Field label="Protein (g)"><Input type="number" inputMode="decimal" min="0" value={r.protein} onChange={(e) => set(i, "protein", e.target.value)} /></Field>
                  <Field label="Carbs (g)"><Input type="number" inputMode="decimal" min="0" value={r.carbs} onChange={(e) => set(i, "carbs", e.target.value)} /></Field>
                  <Field label="Fat (g)"><Input type="number" inputMode="decimal" min="0" value={r.fat} onChange={(e) => set(i, "fat", e.target.value)} /></Field>
                </div>
                {rows.length > 1 && <Button variant="plain" className="mt-2" onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>Remove item</Button>}
              </fieldset>
            ))}
          </div>
          <Button variant="secondary" className="mt-3" onClick={() => setRows((r) => [...r, blank()])}>Add another item</Button>
        </Card>
        {save.error && <Banner tone="bad" title="Not saved">{save.error}</Banner>}
        {save.notice && <Banner tone="good">{save.notice}</Banner>}
        <Button type="submit" disabled={save.saving} className="w-full">{save.saving ? "Saving..." : "Save meal"}</Button>
      </form>

      <Card title="Logged meals">
        {meals.length === 0 ? <EmptyState title="No meals yet" body="Meals you save for this day appear here, grouped by type." /> : (
          <ul className="divide-y divide-sep">
            {TYPES.flatMap((t) => meals.filter((m) => m.mealType === t.value).map((m) => (
              <li key={m.id} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold">{t.label}</div>
                  <Button variant="plain" aria-label={`Delete ${t.label.toLowerCase()} entry`} onClick={() => save.run(async () => { await api(`/api/meals/${m.id}`, { method: "DELETE" }); await reload(); })}>Delete</Button>
                </div>
                <ul className="mt-1 space-y-1 text-[0.9375rem]">
                  {m.items.map((it: any) => (
                    <li key={it.id} className="flex flex-wrap items-center gap-x-2">
                      <span>{it.name}{it.quantity ? ` (${it.quantity} ${it.unit ?? ""})` : ""}</span>
                      <span className="text-label2">{it.kcal != null ? `${fmt(it.kcal)} kcal` : "no calories entered"}</span>
                      {it.source !== "manual" && <SourceBadge source={it.source} verified={it.verified} />}
                    </li>
                  ))}
                </ul>
              </li>
            )))}
          </ul>
        )}
      </Card>
    </div>
  );
}
