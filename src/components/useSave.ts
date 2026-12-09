"use client";
import { useState } from "react";

export function useSave() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  async function run(fn: () => Promise<unknown>, ok?: string) {
    setSaving(true); setError(null); setNotice(null);
    try { const r = await fn(); if (ok) setNotice(ok); return r; }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong"); return undefined; }
    finally { setSaving(false); }
  }
  return { saving, error, notice, run, clear: () => { setError(null); setNotice(null); } };
}
