import { parse, route } from "@/lib/api";
import { conditionInput } from "@/lib/health/validate";
export const GET = route(async ({ repo }) => ({ items: await repo.listConditions() }));
export const POST = route(async ({ repo, req }) => ({ item: await repo.addCondition(await parse(req, conditionInput)) }));
