"use client";
import { useState } from "react";
import { Banner, Button, Card, Field, Input, PageHeader } from "@/components/ui";
import { browserClient } from "@/lib/supabase/browser";

export default function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const f = new FormData(e.currentTarget); const email = String(f.get("email")); const password = String(f.get("password"));
    try {
      const sb = browserClient();
      if (mode === "up") {
        const { error } = await sb.auth.signUp({ email, password });
        if (error) throw error; setMsg({ tone: "good", text: "Check your email to confirm your account, then sign in." });
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error; window.location.assign("/");
      }
    } catch (err) { setMsg({ tone: "bad", text: err instanceof Error ? err.message : "Could not sign in" }); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-sm">
      <PageHeader title={mode === "in" ? "Sign in" : "Create account"} subtitle="Your health data stays private to you." />
      {!configured && <Banner tone="warn" title="Not configured">Authentication needs Supabase credentials. See the deployment guide.</Banner>}
      <form onSubmit={submit}><Card><div className="space-y-3">
        <Field label="Email"><Input type="email" name="email" autoComplete="email" required /></Field>
        <Field label="Password" hint={mode === "up" ? "At least 8 characters." : undefined}><Input type="password" name="password" autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={8} required /></Field>
        {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}
        <Button type="submit" disabled={busy || !configured} className="w-full">{busy ? "Please wait..." : mode === "in" ? "Sign in" : "Create account"}</Button>
        <Button variant="plain" className="w-full" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "Create an account" : "I already have an account"}</Button>
      </div></Card></form>
    </div>
  );
}
