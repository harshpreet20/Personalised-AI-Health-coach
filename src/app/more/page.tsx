import { HubList } from "@/components/HubList";
export default function More() {
  return <HubList title="More" subtitle="Records, reports, and settings." items={[
    { href: "/reports", label: "Reports", desc: "Daily, weekly, monthly summaries" }, { href: "/medical", label: "Medical", desc: "Conditions and medications" },
    { href: "/documents", label: "Documents", desc: "Private medical report storage" }, { href: "/profile", label: "Profile", desc: "Targets, units, export and delete" },
  ]} />;
}
