import { parse, route } from "@/lib/api";
import { medicationInput } from "@/lib/health/validate";
export const GET = route(async ({ repo }) => ({ items: await repo.listMedications() }));
export const POST = route(async ({ repo, req }) => ({ item: await repo.addMedication(await parse(req, medicationInput)) }));
