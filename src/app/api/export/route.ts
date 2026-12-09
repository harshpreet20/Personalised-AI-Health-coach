import { route } from "@/lib/api";
export const GET = route(async ({ repo }) => {
  const data = await repo.exportAll();
  await repo.audit("data_exported");
  return new Response(JSON.stringify(data, null, 2), { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="health-data-export.json"', "cache-control": "private, no-store" } });
});
