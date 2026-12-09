"use client";
import { useCallback, useEffect, useState } from "react";

export class ApiError extends Error { constructor(public code: string, message: string, public status: number) { super(message); } }

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { ...(init?.body && !(init.body instanceof FormData) ? { "content-type": "application/json" } : {}), ...init?.headers } });
  if (!res.ok) {
    let j: any = null; try { j = await res.json(); } catch { /* not json */ }
    throw new ApiError(j?.error?.code ?? "error", j?.error?.message ?? "Request failed", res.status);
  }
  return res.json() as Promise<T>;
}
export const post = <T = any>(path: string, body: unknown, method = "POST") => api<T>(path, { method, body: JSON.stringify(body) });

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const load = useCallback(async () => {
    if (!path) return;
    try { setError(null); setData(await api<T>(path)); } catch (e) { setError(e as ApiError); } finally { setLoading(false); }
  }, [path]);
  useEffect(() => { void load(); }, [load]);
  return { data, error, loading, reload: load };
}

export const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in the browser's timezone
export const fmt = (n: number | null | undefined, d = 0) => (n == null ? "n/a" : n.toLocaleString(undefined, { maximumFractionDigits: d }));
export const hm = (min: number | null | undefined) => (min == null ? "n/a" : `${Math.floor(min / 60)}h ${Math.round(min % 60)}m`);
