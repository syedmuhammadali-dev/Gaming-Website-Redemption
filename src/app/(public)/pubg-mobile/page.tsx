import { ContentCard } from "@/components/content-card";

export const metadata = { title: "PUBG Mobile" };

export default function PubgMobilePage() { return <main className="section-page"><p className="eyebrow">Game hub · PUBG Mobile</p><h1 className="page-title">Drop in with<br /><em>better intel.</em></h1><p className="page-intro">PUBG Mobile updates, event explainers, guides, and transparent reward information for players across regions.</p><div className="card-grid"><ContentCard eyebrow="Updates" title="PUBG Mobile news" description="A clean feed for meaningful game updates and community-facing announcements." href="/gaming-guides" /><ContentCard eyebrow="Events" title="Track upcoming events" description="Find event details, dates, and participation information in one place." href="/gaming-events" /><ContentCard eyebrow="Guides" title="Build your game knowledge" description="Clear, practical guides designed for mobile-first reading." href="/gaming-guides" /></div></main>; }
