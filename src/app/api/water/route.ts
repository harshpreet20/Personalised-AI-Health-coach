import { dateRangeParams, parse, route } from "@/lib/api";
import { waterInput } from "@/lib/health/validate";
export const GET = route(async ({ repo, req }) => { const { from, to } = dateRangeParams(req, 7); return { items: await repo.listWater(from, to) }; });
export const POST = route(async ({ repo, req }) => ({ item: await repo.addWater(await parse(req, waterInput)) }));
