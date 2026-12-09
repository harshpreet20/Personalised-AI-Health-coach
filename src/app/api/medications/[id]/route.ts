import { z } from "zod";
import { parse, route } from "@/lib/api";
import { AppError } from "@/lib/data/repo";
const idOk = (id: string) => { if (!z.string().uuid().safeParse(id).success) throw new AppError("validation", "Invalid id"); };
export const PATCH = route<{ id: string }>(async ({ repo, req, params }) => { idOk(params.id); const { active } = await parse(req, z.object({ active: z.boolean() })); await repo.setMedicationActive(params.id, active); });
export const DELETE = route<{ id: string }>(async ({ repo, params }) => { idOk(params.id); await repo.deleteMedication(params.id); });
