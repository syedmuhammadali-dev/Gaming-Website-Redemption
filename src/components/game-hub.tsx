import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { latestCodes, listArticles, upcomingEvents } from "@/server/queries";

type Props = { gameSlug: string; gameName: string; eyebrow: string; titleLines: [string, string]; intro: string };

/** Shared layout for the Free Fire and PUBG Mobile hubs: real content for one game, with honest empty states. */
export async function GameHub({ gameSlug, gameName, eyebrow, titleLines, intro }: Props) {
  const [articles, codes, events] = await Promise.all([listArticles({ gameSlug, take: 6 }), latestCodes(4, gameSlug), upcomingEvents(3, gameSlug)]);
  return (
    <main className="section-page">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-title">{titleLines[0]}<br /><em>{titleLines[1]}</em></h1>
      <p className="page-intro">{intro}</p>

      <div className="section-head"><h2>Latest {gameName} articles</h2><Link href="/gaming-guides">All guides ↗</Link></div>
      {articles.items.length === 0 ? <p className="empty-inline">No {gameName} articles published yet.</p> : <div className="card-grid">{articles.items.map((article) => <ArticleCard key={article.id} article={article} />)}</div>}

      <div className="section-head"><h2>Redeem codes</h2><Link href={`/redeem-codes?game=${gameSlug}`}>All {gameName} codes ↗</Link></div>
      {codes.length === 0 ? <p className="empty-inline">No verified {gameName} codes right now.</p> : (
        <div className="code-list">{codes.map((code) => <Link className="code-row" key={code.id} href={`/redeem-codes/${code.id}`}><div><span className="card-eyebrow">{code.region || "All regions"}</span><h3>{code.title}</h3></div><span className="card-arrow">View ↗</span></Link>)}</div>
      )}

      <div className="section-head"><h2>Upcoming events</h2><Link href="/gaming-events">Event calendar ↗</Link></div>
      {events.length === 0 ? <p className="empty-inline">No upcoming {gameName} events published yet.</p> : (
        <div className="event-list">{events.map((event) => <Link key={event.id} href={`/gaming-events/${event.slug}`} className="event-row"><div><h3>{event.title}</h3></div><time dateTime={event.startDate.toISOString()}>{event.startDate.toLocaleDateString("en-US", { dateStyle: "medium" })}</time></Link>)}</div>
      )}
      <p className="source-note">{gameName} is a trademark of its respective owner. Gaming Rewards Hub is independent and not affiliated with or endorsed by the publisher.</p>
    </main>
  );
}
