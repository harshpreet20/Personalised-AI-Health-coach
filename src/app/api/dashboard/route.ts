import { route } from "@/lib/api";
import { buildDashboard } from "@/lib/services/dashboard";
export const GET = route(async ({ repo }) => buildDashboard(repo, 30));
