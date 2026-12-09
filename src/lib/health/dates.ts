/** Date helpers operate on YYYY-MM-DD strings in UTC to avoid DST drift. */
export function toDateStr(d: Date): string { return d.toISOString().slice(0, 10); }
export function todayStr(timezone = "UTC", now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
    return parts; // en-CA yields YYYY-MM-DD
  } catch { return toDateStr(now); }
}
export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return toDateStr(d);
}
export function dateRange(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) { out.push(d); if (out.length > 400) break; }
  return out;
}
export function startOfWeek(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  return addDays(date, -dow);
}
export function startOfMonth(date: string): string { return `${date.slice(0, 7)}-01`; }
export function endOfMonth(date: string): string {
  const d = new Date(`${date.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return toDateStr(d);
}
