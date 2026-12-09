import { dateRangeParams, parse, route } from "@/lib/api";
import { bodyInput, softWarnings } from "@/lib/health/validate";
export const GET = route(async ({ repo, req }) => { const { from, to } = dateRangeParams(req, 90); return { items: await repo.listBody(from, to) }; });
export const POST = route(async ({ repo, req }) => {
  const i = await parse(req, bodyInput);
  const item = await repo.upsertBody(i);
  await repo.audit("body_saved", "body_measurement", item.id);
  return { item, warnings: softWarnings(i) };
});
