import { dateRangeParams, parse, route } from "@/lib/api";
import { sleepInput } from "@/lib/health/validate";
export const GET = route(async ({ repo, req }) => { const { from, to } = dateRangeParams(req, 14); return { items: await repo.listSleep(from, to) }; });
export const POST = route(async ({ repo, req }) => ({ item: await repo.upsertSleep(await parse(req, sleepInput)) }));
