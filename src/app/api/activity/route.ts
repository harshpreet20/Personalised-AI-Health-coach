import { dateRangeParams, parse, route } from "@/lib/api";
import { activityInput } from "@/lib/health/validate";
export const GET = route(async ({ repo, req }) => { const { from, to } = dateRangeParams(req, 14); return { items: await repo.listActivity(from, to) }; });
export const PUT = route(async ({ repo, req }) => ({ item: await repo.upsertActivity(await parse(req, activityInput)) }));
