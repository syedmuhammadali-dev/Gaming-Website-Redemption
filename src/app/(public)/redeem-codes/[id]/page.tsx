import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { CopyCodeButton } from "@/components/copy-code-button";
import { reportCode } from "./actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ report?: string }> };

async function getCode(id: string) {
  if (!process.env.DATABASE_URL) return null;
  return db.redeemCode.findFirst({ where: { id, verificationStatus: "VERIFIED", publishedAt: { not: null }, status: { not: "DISABLED" } }, include: { game: true } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const code = await getCode(id);
  if (!code) return { title: "Redeem code not found", robots: { index: false } };
  return { title: code.title, description: code.description, alternates: { canonical: `/redeem-codes/${code.id}` } };
}

export default async function RedeemCodeDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { report } = await searchParams;
  const code = await getCode(id);
  if (!code) notFound();
  const expired = code.status === "EXPIRED" || (code.expiryDate !== null && code.expiryDate <= new Date());
  return (
    <main className="section-page code-detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/redeem-codes">Redeem codes</Link><span>/</span><span>{code.game.name}</span></nav>
      <p className="eyebrow">{code.game.name} · {code.region || "All regions"}</p>
      <h1 className="page-title">{code.title}</h1>
      <p className="page-intro">{code.description}</p>
      <div className={`code-detail-card${expired ? " code-expired" : ""}`}>
        <span className="card-eyebrow">{expired ? "Expired code" : "Verified code"}</span>
        <code>{code.code}</code>
        {expired ? <p className="code-meta">This code expired{code.expiryDate ? ` on ${code.expiryDate.toLocaleDateString("en-US", { dateStyle: "medium" })}` : ""} and will most likely no longer work.</p> : (
          <>
            <CopyCodeButton code={code.code} />
            <p className="code-meta">{code.expiryDate ? `Expires: ${code.expiryDate.toLocaleDateString("en-US", { dateStyle: "medium" })}` : "No listed expiry"} · Always follow the official redemption process for your region.</p>
          </>
        )}
      </div>
      {code.sourceReference ? <p className="source-note">Source: <a href={code.sourceReference} target="_blank" rel="noreferrer noopener nofollow">reference ↗</a></p> : null}
      <section className="report-box" aria-labelledby="report-heading">
        <h2 id="report-heading">Is something wrong with this code?</h2>
        {report === "sent" ? <p className="success-note" role="status">Thanks. Our team will review your report.</p> : null}
        {report === "rate" ? <p className="form-error" role="alert">Too many reports from your connection. Please try again later.</p> : null}
        <form action={reportCode} className="report-form">
          <input type="hidden" name="codeId" value={code.id} />
          <label>Reason<select name="reason" required defaultValue=""><option value="" disabled>Select a reason</option><option>Code does not work</option><option>Code has expired</option><option>Information is incorrect</option><option>Other</option></select></label>
          <label>Details (optional)<textarea name="details" rows={2} maxLength={500} /></label>
          <button className="button button-quiet" type="submit">Send report</button>
        </form>
      </section>
    </main>
  );
}
