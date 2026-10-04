import Image from "next/image";
import Link from "next/link";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteMedia, uploadMedia } from "./actions";

export const metadata = { title: "Media | Admin" };
type Props = { searchParams: Promise<{ page?: string; saved?: string; deleted?: string; error?: string }> };
const pageSize = 24;
const errors: Record<string, string> = {
  "not-configured": "Image storage is not configured. Set BLOB_READ_WRITE_TOKEN (Vercel Blob) to enable uploads.",
  invalid: "Please choose an image file.",
  "too-large": "Images must be 4 MB or smaller.",
  type: "Only PNG, JPEG and WebP images are allowed.",
};

export default async function MediaAdminPage({ searchParams }: Props) {
  await requirePagePermission("media:manage");
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const [items, total] = await Promise.all([db.media.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }), db.media.count()]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const storageReady = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Assets</p><h1>Media</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Image uploaded. Copy its URL into an article.</p> : null}
      {query.deleted ? <p className="success-note" role="status">Image deleted.</p> : null}
      {query.error ? <p className="form-error" role="alert">{errors[query.error] ?? errors.invalid}</p> : null}
      <section className="admin-form-panel">
        <p className="eyebrow">Upload image</p>
        {!storageReady ? <p className="form-error">Uploads are disabled until BLOB_READ_WRITE_TOKEN is configured.</p> : null}
        <form action={uploadMedia} className="admin-form">
          <div className="admin-form-row">
            <label>File (PNG, JPEG or WebP, max 4 MB)<input name="file" type="file" accept="image/png,image/jpeg,image/webp" required disabled={!storageReady} /></label>
            <label>Alt text<input name="alt" maxLength={200} placeholder="Describe the image" disabled={!storageReady} /></label>
          </div>
          <div className="admin-form-actions"><button className="button button-primary" type="submit" disabled={!storageReady}>Upload</button></div>
        </form>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">Library ({total})</p>
        {items.length === 0 ? <p className="table-empty">No images uploaded yet.</p> : (
          <div className="media-grid">
            {items.map((item) => (
              <figure key={item.id} className="media-item">
                <Image src={item.url} alt={item.alt ?? ""} width={240} height={160} unoptimized loading="lazy" />
                <figcaption>
                  <input readOnly value={item.url} aria-label="Image URL" />
                  <small>{(item.size / 1024).toFixed(0)} KB · {item.createdAt.toLocaleDateString()}</small>
                  <form action={deleteMedia}><input type="hidden" name="id" value={item.id} /><ConfirmButton label="Delete" title="Delete image?" message="Articles that use this image URL will show a broken image. This cannot be undone." /></form>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <nav className="pagination" aria-label="Pagination">
          {page > 1 ? <Link href={`/admin/media?page=${page - 1}`}>← Previous</Link> : <span />}
          <small>Page {page} of {totalPages}</small>
          {page < totalPages ? <Link href={`/admin/media?page=${page + 1}`}>Next →</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}
