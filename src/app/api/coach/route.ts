import { parse, rateLimit, route } from "@/lib/api";
import { askCoach } from "@/lib/ai/coach";
import { getProvider } from "@/lib/ai/provider";
import { addDays, todayStr } from "@/lib/health/dates";
import { coachInput } from "@/lib/health/validate";
import { loadHealthData } from "@/lib/services/load";

export const GET = route(async ({ repo, req }) => {
  const cid = new URL(req.url).searchParams.get("conversationId") ?? (await repo.latestConversationId());
  return { conversationId: cid, messages: cid ? await repo.listMessages(cid) : [], provider: getProvider().name };
});

export const POST = route(async ({ repo, req }) => {
  rateLimit(`coach:${repo.mode}`, 20, 60_000);
  const { message, conversationId } = await parse(req, coachInput);
  const profile = await repo.getProfile();
  if (!profile?.disclaimerAcceptedAt) return Response.json({ error: { code: "forbidden", message: "Please accept the health disclaimer in your profile first." } }, { status: 403 });
  const today = todayStr(profile.timezone);
  const data = await loadHealthData(repo, addDays(today, -29), today);
  const cid = conversationId ?? (await repo.latestConversationId()) ?? (await repo.newConversation());
  const result = await askCoach(message, data, today, getProvider());
  await repo.saveMessage({ conversationId: cid, role: "user", content: message, citedFields: [], dataGaps: [] });
  const saved = await repo.saveMessage({ conversationId: cid, role: "assistant", content: result.reply, safetyLevel: result.safetyLevel, citedFields: result.citedFields, dataGaps: result.dataGaps, provider: result.provider });
  await repo.audit("coach_message", "ai_message", saved.id); // event only, never the content
  return { conversationId: cid, ...result };
});
