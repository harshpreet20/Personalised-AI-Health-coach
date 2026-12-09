import { z } from "zod";
import { parse, route } from "@/lib/api";
export const DELETE = route(async ({ repo, req }) => {
  await parse(req, z.object({ confirm: z.literal("DELETE") }));
  await repo.deleteAllData();
  return { ok: true, note: "All health data was deleted. Removing the sign-in account itself is a separate server job." };
});
