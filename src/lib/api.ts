import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { AppError, type Repo } from "./data/repo";
import { getRepo } from "./data/index";

export type Ctx<P = Record<string, string>> = { repo: Repo; req: Request; params: P };

const err = (code: string, message: string, status: number) => NextResponse.json({ error: { code, message } }, { status });

/** Same-origin check for state-changing requests (defense in depth on top of SameSite cookies). */
function sameOrigin(req: Request): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients (tests, curl) send none; they still need a session
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try { return new URL(origin).host === host; } catch { return false; }
}

export function route<P = Record<string, string>>(fn: (c: Ctx<P>) => Promise<unknown>) {
  return async (req: Request, segment: { params: Promise<P> }) => {
    try {
      if (!sameOrigin(req)) return err("forbidden", "Cross-origin request blocked", 403);
      const repo = await getRepo();
      const params = (await segment?.params) ?? ({} as P);
      const out = await fn({ repo, req, params });
      if (out instanceof Response) return out;
      return NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof ZodError) return err("validation", e.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "), 400);
      if (e instanceof AppError) return err(e.code, e.message, e.status);
      // Never log request bodies or health values. Error name only.
      console.error("api_error", e instanceof Error ? e.name : "unknown");
      return err("internal", "Something went wrong", 500);
    }
  };
}

export async function parse<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 100_000) throw new AppError("validation", "Request too large", 413);
  let json: unknown;
  try { json = await req.json(); } catch { throw new AppError("validation", "Invalid JSON"); }
  return schema.parse(json);
}

export function dateRangeParams(req: Request, fallbackDays = 30): { from: string; to: string } {
  const u = new URL(req.url);
  const re = /^\d{4}-\d{2}-\d{2}$/;
  const to = u.searchParams.get("to");
  const from = u.searchParams.get("from");
  const t = to && re.test(to) ? to : new Date().toISOString().slice(0, 10);
  const f = from && re.test(from) ? from : new Date(Date.parse(t) - fallbackDays * 86400000).toISOString().slice(0, 10);
  return { from: f, to: t };
}

const hits = new Map<string, number[]>();
/** In-memory sliding window limiter. Single instance only: replace with a shared store when scaling out. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) throw new AppError("rate_limited", "Too many requests. Try again shortly.", 429);
  arr.push(now); hits.set(key, arr);
}
export const __resetRateLimit = () => hits.clear();
