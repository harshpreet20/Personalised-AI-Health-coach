import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
export function HubList({ title, subtitle, items }: { title: string; subtitle: string; items: { href: string; label: string; desc: string }[] }) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="!p-0 overflow-hidden"><ul className="divide-y divide-sep">{items.map((i) => (
        <li key={i.href}><Link href={i.href} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 active:bg-card2"><span><span className="block font-semibold">{i.label}</span><span className="block text-[0.9375rem] text-label2">{i.desc}</span></span><span aria-hidden className="text-label2">&rsaquo;</span></Link></li>
      ))}</ul></Card>
    </div>
  );
}
