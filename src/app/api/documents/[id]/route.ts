import { z } from "zod";
import { route } from "@/lib/api";
import { AppError } from "@/lib/data/repo";
const idOk = (id: string) => { if (!z.string().uuid().safeParse(id).success) throw new AppError("validation", "Invalid id"); };

export const GET = route<{ id: string }>(async ({ repo, params }) => {
  idOk(params.id);
  const doc = await repo.getDocumentBytes(params.id);
  if (!doc) throw new AppError("not_found", "Document not found", 404);
  await repo.audit("document_downloaded", "document", params.id);
  const ext = doc.meta.mimeType === "application/pdf" ? "pdf" : doc.meta.mimeType === "image/png" ? "png" : "jpg";
  return new Response(doc.bytes as BodyInit, {
    headers: { "content-type": doc.meta.mimeType, "content-disposition": `attachment; filename="document.${ext}"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" },
  });
});
export const DELETE = route<{ id: string }>(async ({ repo, params }) => { idOk(params.id); await repo.deleteDocument(params.id); await repo.audit("document_deleted", "document", params.id); });
