import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/server/db";
import { AdBanner } from "@/components/ads";

export const metadata: Metadata = {
  title: "Redeem Codes",
  description: "Source-backed redeem-code information for Free Fire and PUBG Mobile, with region, expiry and verification status.",
  alternates: { canonical: "/redeem-codes" },
};

type Props = { searchParams: Promise<{ game?: string; page?: string }> };
const pageSize = 20;

export default async function RedeemCodesPage({ searchParams }: Props) {
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const gameSlug = /^[a-z0-9-]{1,60}$/.test(query.game ?? "") ? query.game : undefined;
  const now = new Date();
  const published = { verificationStatus: "VERIFIED" as const, publishedAt: { not: null }, ...(gameSlug ? { game: { slug: gameSlug } } : {}) };
  const activeWhere = { ...published, status: "ACTIVE" as const, OR: [{ expiryDate: null }, { expiryDate: { gt: now } }] };
  const expiredWhere = { ...published, expiryDate: { lte: now, gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };

  const hasDb = Boolean(process.env.DATABASE_URL);
  const [codes, total, expired, games] = hasDb
    ? await Promise.all([
        db.redeemCode.findMany({ where: activeWhere, orderBy: { publishedAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { game: true } }),
        db.redeemCode.count({ where: activeWhere }),
        db.redeemCode.findMany({ where: expiredWhere, orderBy: { expiryDate: "desc" }, take: 10, include: { game: true } }),
        db.game.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }),
      ])
    : [[], 0, [], []];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const href = (nextPage: number) => `/redeem-codes?${new URLSearchParams({ ...(gameSlug ? { game: gameSlug } : {}), page: String(nextPage) })}`;

  return (
    <main className="section-page">
      <p className="eyebrow">Transparent rewards information</p>
      <h1 className="page-title">Redeem codes,<br /><em>properly checked.</em></h1>
      <p className="page-intro">This directory lists only source-backed codes with game, region, expiry, and verification status. We do not generate or invent codes, and we cannot guarantee that a code works for every account or region.</p>
      <nav className="filter-tabs" aria-label="Filter by game">
        <Link href="/redeem-codes" className={!gameSlug ? "active" : undefined}>All games</Link>
        {games.map((game) => <Link key={game.slug} href={`/redeem-codes?game=${game.slug}`} className={gameSlug === game.slug ? "active" : undefined}>{game.name}</Link>)}
      </nav>
      {codes.length === 0 ? (
        <div className="empty-state"><span className="empty-icon">◎</span><h2>No verified codes published right now</h2><p>We publish a code only after checking its source and validity. Check back for updates.</p></div>
      ) : (
        <div className="code-list">
          {codes.map((code) => (
            <Link className="code-row" key={code.id} href={`/redeem-codes/${code.id}`}>
              <div>
                <span className="card-eyebrow">{code.game.name} · {code.region || "All regions"}{code.expiryDate ? ` · Expires ${code.expiryDate.toLocaleDateString("en-US", { dateStyle: "medium" })}` : ""}</span>
                <h2>{code.title}</h2>
                <p>{code.description}</p>
              </div>
              <span className="card-arrow">View code ↗</span>
            </Link>
          ))}
        </div>
      )}
      <nav className="pagination" aria-label="Pagination">
        {page > 1 ? <Link href={href(page - 1)}>← Previous</Link> : <span />}
        <small>Page {page} of {totalPages}</small>
        {page < totalPages ? <Link href={href(page + 1)}>Next →</Link> : <span />}
      </nav>
      <AdBanner />
      {expired.length > 0 ? (
        <section className="expired-section" aria-labelledby="expired-heading">
          <h2 id="expired-heading">Recently expired</h2>
          <p className="table-note">These codes have passed their listed expiry date and will probably no longer work.</p>
          <div className="code-list">
            {expired.map((code) => (
              <Link className="code-row code-row-expired" key={code.id} href={`/redeem-codes/${code.id}`}>
                <div><span className="card-eyebrow">{code.game.name} · Expired {code.expiryDate?.toLocaleDateString("en-US", { dateStyle: "medium" })}</span><h2>{code.title}</h2></div>
                <span className="card-arrow">Details ↗</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
