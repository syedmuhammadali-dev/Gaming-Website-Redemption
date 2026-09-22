import { ContentCard } from "@/components/content-card";

export const metadata = { title: "Gaming Guides" };

export default function GuidesPage() { return <main className="section-page"><p className="eyebrow">Play smarter</p><h1 className="page-title">Guides for the<br /><em>next match.</em></h1><p className="page-intro">Useful explainers for settings, events, updates, and game systems — written for players who want clarity, not clickbait.</p><div className="card-grid"><ContentCard eyebrow="Coming soon" title="Beginner-friendly game explainers" description="Clear introductions to common systems and seasonal changes." href="/free-fire" /><ContentCard eyebrow="Coming soon" title="Event participation guides" description="Understand dates, eligibility, and official participation steps." href="/gaming-events" /><ContentCard eyebrow="Coming soon" title="Settings and performance" description="Practical tips for a smoother mobile gaming experience." href="/pubg-mobile" /></div></main>; }
