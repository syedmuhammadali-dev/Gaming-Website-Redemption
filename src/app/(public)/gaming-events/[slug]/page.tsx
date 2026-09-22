import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/server/db";

type Props = { params: Promise<{ slug: string }> };
async function getEvent(slug: string) { if (!process.env.DATABASE_URL) return null; return db.gameEvent.findFirst({ where: { slug, status: "PUBLISHED" }, include: { game: true } }); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const event = await getEvent((await params).slug); return event ? { title: event.title, description: event.description } : { title: "Event not found" }; }
export default async function EventDetailPage({ params }: Props) { const event = await getEvent((await params).slug); if (!event) notFound(); const jsonLd = { "@context": "https://schema.org", "@type": "Event", name: event.title, description: event.description, startDate: event.startDate.toISOString(), endDate: event.endDate?.toISOString() }; return <main className="section-page event-detail-page"><p className="eyebrow">{event.game?.name || "Gaming event"}</p><h1 className="page-title">{event.title}</h1><div className="event-date-card"><span className="card-eyebrow">Event dates</span><strong>{event.startDate.toLocaleDateString("en-US", { dateStyle: "long" })}</strong>{event.endDate ? <span>through {event.endDate.toLocaleDateString("en-US", { dateStyle: "long" })}</span> : null}</div><div className="article-content"><p>{event.description}</p></div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} /></main>; }
