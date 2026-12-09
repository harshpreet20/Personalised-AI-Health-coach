export const MAX_DOC_BYTES = 10 * 1024 * 1024;
export const ALLOWED_DOC_MIME = ["application/pdf", "image/jpeg", "image/png"] as const;

/** Verify the real file signature. The client supplied MIME type is never trusted on its own. */
export function sniffMime(b: Uint8Array): (typeof ALLOWED_DOC_MIME)[number] | null {
  if (b.length >= 5 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d) return "application/pdf";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}
