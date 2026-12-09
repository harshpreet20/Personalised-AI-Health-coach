import { z } from "zod";
import { rateLimit, route } from "@/lib/api";
import { AppError } from "@/lib/data/repo";
import { ALLOWED_DOC_MIME, MAX_DOC_BYTES, sniffMime } from "@/lib/files";

const meta = z.object({
  title: z.string().min(1).max(120),
  docType: z.enum(["lab_report", "imaging", "prescription", "discharge_summary", "other"]),
  docDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("").transform(() => undefined)),
});

export const GET = route(async ({ repo }) => ({ items: await repo.listDocuments() }));

export const POST = route(async ({ repo, req }) => {
  rateLimit(`upload:${repo.mode}`, 20, 60_000);
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_DOC_BYTES + 100_000) throw new AppError("validation", "File too large (10 MB max)", 413);
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new AppError("validation", "A file is required");
  if (file.size === 0 || file.size > MAX_DOC_BYTES) throw new AppError("validation", "File must be between 1 byte and 10 MB");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const real = sniffMime(bytes);
  if (!real || !ALLOWED_DOC_MIME.includes(real)) throw new AppError("validation", "Only PDF, JPEG, or PNG files are allowed");
  const m = meta.parse({ title: form.get("title"), docType: form.get("docType"), docDate: form.get("docDate") ?? undefined });
  const item = await repo.addDocument({ ...m, mimeType: real }, bytes);
  await repo.audit("document_uploaded", "document", item.id);
  return { item };
});
