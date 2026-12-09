import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { runtimeMode } from "@/lib/data/index";

export const metadata: Metadata = { title: "Health Coach", description: "Personal health tracking with an AI coach. Wellness guidance, not medical advice." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", colorScheme: "light dark" };
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const mode = runtimeMode();
  const banner = mode === "local" ? (
    <div role="status" className="bg-warntint px-4 py-2 text-center text-[0.875rem] text-label">
      <strong className="text-warn">Local development mode.</strong> Data is stored on this machine, for one user, and is not for real health records.
    </div>
  ) : null;
  return (
    <html lang="en">
      <body>
        {mode === "unconfigured" ? (
          <main className="mx-auto max-w-xl p-6">
            <h1 className="text-2xl font-bold">Setup required</h1>
            <p className="mt-2 text-label2">Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to connect your database. For local development only, set <code>LOCAL_MODE=1</code>. See docs/technical/DEPLOYMENT_GUIDE.md.</p>
          </main>
        ) : (
          <Shell banner={banner}>{children}</Shell>
        )}
      </body>
    </html>
  );
}
