import { dateRangeParams, parse, route } from "@/lib/api";
import { mealInput } from "@/lib/health/validate";
export const GET = route(async ({ repo, req }) => { const { from, to } = dateRangeParams(req, 7); return { items: await repo.listMeals(from, to) }; });
export const POST = route(async ({ repo, req }) => { const item = await repo.createMeal(await parse(req, mealInput)); await repo.audit("meal_created", "meal", item.id); return { item }; });
