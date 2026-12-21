import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// No SVG: it can carry scripts. The first bytes must match the declared type.
const SIGNATURES: Record<string, (b: Uint8Array) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/gif": (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46,
  "image/webp": (b) =>
    String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  "image/avif": (b) => String.fromCharCode(...b.slice(4, 12)).startsWith("ftypavi"),
};

export class MediaError extends Error {}

export async function saveMedia(
  db: Pool,
  bytes: Uint8Array,
  mimeType: string,
  uploadedBy: string,
): Promise<string> {
  const mime = mimeType.split(";")[0]!.trim().toLowerCase();
  const matches = SIGNATURES[mime];
  if (!matches) throw new MediaError("Upload a JPG, PNG, WebP, GIF or AVIF image.");
  if (bytes.length === 0) throw new MediaError("The file is empty.");
  if (bytes.length > MAX_UPLOAD_BYTES) throw new MediaError("Images must be 5 MB or smaller.");
  if (!matches(bytes)) throw new MediaError("The file is not a valid image.");
  const id = randomUUID();
  await db.query("INSERT INTO `media` (id, mime, data, uploaded_by) VALUES (?, ?, ?, ?)", [
    id,
    mime,
    Buffer.from(bytes),
    uploadedBy,
  ]);
  return `/api/media/${id}`;
}

export async function mediaResponse(db: Pool, id: string): Promise<Response> {
  const [rows] = await db.query<RowDataPacket[]>("SELECT mime, data FROM `media` WHERE id = ?", [
    id,
  ]);
  const row = rows[0];
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row["data"] as Buffer), {
    headers: {
      "Content-Type": String(row["mime"]),
      // Uploads never change: a new upload gets a new id.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
