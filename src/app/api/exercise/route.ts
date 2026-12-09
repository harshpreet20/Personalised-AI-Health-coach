import { dateRangeParams, parse, route } from "@/lib/api";
import { exerciseInput } from "@/lib/health/validate";
export const GET = route(async ({ repo, req }) => { const { from, to } = dateRangeParams(req, 14); return { items: await repo.listExercise(from, to) }; });
export const POST = route(async ({ repo, req }) => ({ item: await repo.addExercise(await parse(req, exerciseInput)) }));
