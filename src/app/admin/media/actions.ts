"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { del, put } from "@vercel/blob";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const maxBytes = 4 * 1024 * 1024;
// Detect the real format from the file header; the browser-supplied MIME type and extension are never trusted.
const signatures: { mime: string; ext: string; test: (b: Uint8Array) => boolean }[] = [
  { mime: "image/png", ext: "png", test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/webp", ext: "webp", test: (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 },
];

export async function uploadMedia(formData: FormData) {
  const actor = await requirePermission("media:manage");
  if (!process.env.BLOB_READ_WRITE_TOKEN) redirect("/admin/media?error=not-configured");
  const file = formData.get("file");
  const alt = z.string().trim().max(200).safeParse(formData.get("alt") ?? "");
  if (!(file instanceof File) || file.size === 0 || !alt.success) redirect("/admin/media?error=invalid");
  if (file.size > maxBytes) redirect("/admin/media?error=too-large");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = signatures.find((signature) => signature.test(bytes));
  if (!type) redirect("/admin/media?error=type");
  const blob = await put(`media/${Date.now()}.${type.ext}`, new Blob([bytes], { type: type.mime }), { access: "public", addRandomSuffix: true, contentType: type.mime });
  await db.$transaction(async (tx) => {
    const media = await tx.media.create({ data: { url: blob.url, pathname: blob.pathname, mimeType: type.mime, size: bytes.byteLength, alt: alt.data || null, uploadedById: actor.id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "create", target: `media:${media.id}`, metadata: { mimeType: type.mime, size: bytes.byteLength } } });
  });
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("media:manage");
  const id = String(formData.get("id") || "");
  const media = await db.media.findUnique({ where: { id } });
  if (!media) throw new Error("File not found.");
  // Remove the database record first so a failed blob deletion can never leave a dangling reference.
  await db.$transaction(async (tx) => {
    await tx.media.delete({ where: { id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "delete", target: `media:${id}`, metadata: { pathname: media.pathname } } });
  });
  if (process.env.BLOB_READ_WRITE_TOKEN) await del(media.url).catch((error) => console.error("[media] blob deletion failed", error));
  revalidatePath("/admin/media");
  redirect("/admin/media?deleted=1");
}
