import clsx from "clsx";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3">
      <div>
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-label2">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function Card({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={clsx("rounded-[14px] bg-card p-4 shadow-[0_0_0_1px_var(--sep)]", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-[1.0625rem] font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-opacity disabled:opacity-50 active:opacity-70";
export function Button({ variant = "primary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "plain" }) {
  const v = {
    primary: "bg-accentsolid text-white",
    secondary: "bg-card2 text-label",
    danger: "bg-badtint text-bad",
    plain: "text-accent",
  }[variant];
  return <button type="button" className={clsx(btn, v, className)} {...p} />;
}

const fieldBase = "min-h-11 w-full rounded-xl border border-sep bg-card2 px-3 text-label placeholder:text-label2 focus:border-accent";
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[0.9375rem] font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[0.8125rem] text-label2">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-[0.8125rem] text-bad">{error}</span>}
    </label>
  );
}
// className is destructured so a caller's className extends the base styles instead of replacing them.
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input className={clsx(fieldBase, className)} {...p} />;
export const Select = ({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select className={clsx(fieldBase, className)} {...p} />;
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={clsx(fieldBase, "min-h-24 py-2", className)} {...p} />;

export function Stat({ label, value, unit, note }: { label: string; value: ReactNode; unit?: string; note?: ReactNode }) {
  return (
    <div className="rounded-xl bg-card2 p-3">
      <div className="text-[0.8125rem] text-label2">{label}</div>
      <div className="mt-0.5 text-2xl font-semibold tabular-nums">
        {value}
        {unit && <span className="ml-1 text-[0.9375rem] font-medium text-label2">{unit}</span>}
      </div>
      {note && <div className="mt-0.5 text-[0.8125rem] text-label2">{note}</div>}
    </div>
  );
}

/** Status is never conveyed by color alone: always an icon-free text label plus tint. */
export function Banner({ tone = "info", title, children }: { tone?: "info" | "warn" | "bad" | "good"; title?: string; children?: ReactNode }) {
  const t = { info: "bg-accenttint text-label", warn: "bg-warntint text-label", bad: "bg-badtint text-label", good: "bg-goodtint text-label" }[tone];
  const lead = { info: "Note", warn: "Heads up", bad: "Important", good: "Done" }[tone];
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={clsx("rounded-xl p-3 text-[0.9375rem]", t)}>
      <strong className={clsx(tone === "warn" && "text-warn", tone === "bad" && "text-bad", tone === "good" && "text-good", tone === "info" && "text-accent")}>{title ?? lead}.</strong>{" "}
      {children}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-sep p-6 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-label2">{body}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function SourceBadge({ source, verified }: { source: string; verified?: boolean }) {
  const label = { manual: "Entered by you", device_estimate: "Device estimate", ai_estimate: "AI estimate", clinician: "Clinician", import: "Imported" }[source] ?? source;
  return <span className="rounded-md bg-card2 px-1.5 py-0.5 text-[0.75rem] text-label2">{label}{verified ? ", verified" : ""}</span>;
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={clsx("grid gap-1 rounded-xl bg-card2 p-1", options.length > 3 ? "grid-cols-3 sm:grid-cols-5" : options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={clsx("min-h-11 rounded-lg px-2 text-[0.9375rem] font-medium", value === o.value ? "bg-card shadow-sm" : "text-label2")}>{o.label}</button>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) { return <div aria-hidden className={clsx("animate-pulse rounded-xl bg-card2", className)} />; }
