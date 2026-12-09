import { parse, route } from "@/lib/api";
import { profileInput } from "@/lib/health/validate";
export const GET = route(async ({ repo }) => ({ profile: await repo.getProfile() }));
export const PUT = route(async ({ repo, req }) => { const p = await repo.upsertProfile(await parse(req, profileInput)); await repo.audit("profile_updated", "profile"); return { profile: p }; });
