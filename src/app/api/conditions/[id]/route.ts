import { z } from "zod";
import { route } from "@/lib/api";
import { AppError } from "@/lib/data/repo";
export const DELETE = route<{ id: string }>(async ({ repo, params }) => {
  if (!z.string().uuid().safeParse(params.id).success) throw new AppError("validation", "Invalid id");
  await repo.deleteCondition(params.id);
});
