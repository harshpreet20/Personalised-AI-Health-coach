import { AppError, type Repo } from "./repo";
import { createLocalRepo } from "./local";
import { createSupabaseRepo } from "./supabase";
import { serverClient, supabaseConfigured } from "../supabase/server";

export type RuntimeMode = "supabase" | "local" | "unconfigured";

export function runtimeMode(): RuntimeMode {
  if (supabaseConfigured()) return "supabase";
  if (process.env.LOCAL_MODE === "1" && process.env.NODE_ENV !== "production") return "local";
  return "unconfigured";
}

/** Resolve the repository for the current request. Throws AppError(unauthenticated) when there is no session. */
export async function getRepo(): Promise<Repo> {
  const mode = runtimeMode();
  if (mode === "local") return createLocalRepo();
  if (mode === "supabase") {
    const sb = await serverClient();
    const { data } = await sb.auth.getUser(); // validates the JWT with the auth server, not just the cookie
    if (!data.user) throw new AppError("unauthenticated", "Sign in required", 401);
    return createSupabaseRepo(sb, data.user.id);
  }
  throw new AppError("unavailable", "Server is not configured", 503);
}
