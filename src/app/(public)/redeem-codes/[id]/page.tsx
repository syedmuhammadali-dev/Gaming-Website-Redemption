import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { CopyCodeButton } from "@/components/copy-code-button";

type Props = { params: Promise<{ id: string }> };
async function getCode(id: string) { if (!process.env.DATABASE_URL) return null; return db.redeemCode.findFirst({ where: { id, status: "ACTIVE", verificationStatus: "VERIFIED", publishedAt: { not: null } }, include: { game: true } }); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const code = await getCode((await params).id); return code ? { title: code.title, description: code.description } : { title: "Redeem code not found" }; }
export default async function RedeemCodeDetailPage({ params }: Props) { const code = await getCode((await params).id); if (!code) notFound(); return <main className="section-page code-detail-page"><p className="eyebrow">{code.game.name} · {code.region || "All regions"}</p><h1 className="page-title">{code.title}</h1><p className="page-intro">{code.description}</p><div className="code-detail-card"><span className="card-eyebrow">Verified code</span><code>{code.code}</code><CopyCodeButton code={code.code} /><p className="code-meta">{code.expiryDate ? `Expiry: ${code.expiryDate.toLocaleDateString()}` : "No listed expiry"} · Always check the official redemption process for your region.</p></div>{code.sourceReference ? <p className="source-note">Source: <a href={code.sourceReference} target="_blank" rel="noreferrer">official reference ↗</a></p> : null}</main>; }
