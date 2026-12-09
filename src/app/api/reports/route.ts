import { z } from "zod";
import { parse, rateLimit, route } from "@/lib/api";
import { getProvider } from "@/lib/ai/provider";
import { todayStr } from "@/lib/health/dates";
import { generateReport } from "@/lib/services/reports";

export const GET = route(async ({ repo }) => ({ items: (await repo.listReports()).reverse() }));
export const POST = route(async ({ repo, req }) => {
  rateLimit(`report:${repo.mode}`, 10, 60_000);
  const body = await parse(req, z.object({ period: z.enum(["daily", "weekly", "monthly"]), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }));
  const profile = await repo.getProfile();
  const report = await generateReport(repo, body.period, body.date ?? todayStr(profile?.timezone ?? "UTC"), getProvider());
  await repo.audit("report_generated", "report", report.id);
  return { item: report };
});
