import { HubList } from "@/components/HubList";
export default function Log() {
  return <HubList title="Log" subtitle="Add to today's record." items={[
    { href: "/body", label: "Body", desc: "Weight and body composition" }, { href: "/nutrition", label: "Nutrition", desc: "Meals, snacks, drinks, macros" },
    { href: "/hydration", label: "Hydration", desc: "Water intake" }, { href: "/activity", label: "Activity", desc: "Steps, calories burned, workouts" }, { href: "/sleep", label: "Sleep", desc: "Duration and quality" },
  ]} />;
}
