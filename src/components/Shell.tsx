"use client";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const SIDEBAR = [
  { href: "/", label: "Today" }, { href: "/body", label: "Body" }, { href: "/nutrition", label: "Nutrition" },
  { href: "/hydration", label: "Hydration" }, { href: "/activity", label: "Activity" }, { href: "/sleep", label: "Sleep" },
  { href: "/trends", label: "Trends" }, { href: "/coach", label: "Coach" }, { href: "/reports", label: "Reports" },
  { href: "/medical", label: "Medical" }, { href: "/documents", label: "Documents" }, { href: "/profile", label: "Profile" },
];
const TABS = [
  { href: "/", label: "Today", match: ["/"] },
  { href: "/log", label: "Log", match: ["/log", "/body", "/nutrition", "/hydration", "/activity", "/sleep"] },
  { href: "/trends", label: "Trends", match: ["/trends", "/reports"] },
  { href: "/coach", label: "Coach", match: ["/coach"] },
  { href: "/more", label: "More", match: ["/more", "/medical", "/documents", "/profile"] },
];

const Icon = ({ name }: { name: string }) => {
  const d: Record<string, string> = {
    Today: "M3 11l9-8 9 8v10a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1z",
    Log: "M12 5v14M5 12h14",
    Trends: "M3 17l6-6 4 4 8-8M15 7h6v6",
    Coach: "M4 5h16v11H9l-5 4z",
    More: "M5 12h.01M12 12h.01M19 12h.01",
  };
  return <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d[name] ?? d.More} /></svg>;
};

export function Shell({ children, banner }: { children: ReactNode; banner?: ReactNode }) {
  const path = usePathname();
  if (path === "/login") return <main className="mx-auto max-w-3xl px-4 pt-10">{children}</main>;
  const active = (m: string[]) => m.some((x) => (x === "/" ? path === "/" : path.startsWith(x)));
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="hidden border-r border-sep bg-card p-4 lg:block" aria-label="Primary">
        <div className="mb-6 px-2 text-lg font-bold">Health Coach</div>
        <nav className="space-y-1">
          {SIDEBAR.map((i) => (
            <Link key={i.href} href={i.href} aria-current={(i.href === "/" ? path === "/" : path.startsWith(i.href)) ? "page" : undefined}
              className={clsx("flex min-h-10 items-center rounded-lg px-3 font-medium", (i.href === "/" ? path === "/" : path.startsWith(i.href)) ? "bg-accenttint text-accent" : "text-label hover:bg-card2")}>{i.label}</Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        {banner}
        <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 lg:pb-10 lg:pt-10">{children}</main>
      </div>
      <nav aria-label="Primary" className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-sep bg-card/95 backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map((t) => (
            <li key={t.href}>
              <Link href={t.href} aria-current={active(t.match) ? "page" : undefined}
                className={clsx("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.75rem] font-medium", active(t.match) ? "text-accent" : "text-label2")}>
                <Icon name={t.label} />{t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
