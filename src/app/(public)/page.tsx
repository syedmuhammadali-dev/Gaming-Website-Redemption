import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { AdBanner } from "@/components/ads";
import { latestCodes, listArticles, openGiveaways, trendingArticles, upcomingEvents } from "@/server/queries";

export const revalidate = 300;

function SectionHead({ title, href, cta }: { title: string; href: string; cta: string }) {
  return <div className="section-head"><h2>{title}</h2><Link href={href}>{cta} ↗</Link></div>;
}

export default async function Home() {
  const [codes, freeFire, pubg, guides, events, giveaways, trending] = await Promise.all([
    latestCodes(4),
    listArticles({ gameSlug: "free-fire", take: 3 }),
    listArticles({ gameSlug: "pubg-mobile", take: 3 }),
    listArticles({ categorySlug: "gaming-guides", take: 3 }),
    upcomingEvents(3),
    openGiveaways(3),
    trendingArticles(4),
  ]);
  return (
    <main className="home-page">
      <section className="hero-card">
        <p className="eyebrow">Verified gaming intelligence</p>
        <h1>Gaming Rewards,<br /><em>Codes &amp; Guides</em></h1>
        <p className="hero-copy">A trusted home for gaming updates, legitimate redeem-code information, events, and practical guides — built for players, not hype.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/redeem-codes">Browse redeem codes <span>↗</span></Link>
          <Link className="button button-quiet" href="/gaming-guides">Read the guides</Link>
          <Link className="button button-quiet" href="/spin-and-win">Try Spin &amp; Win</Link>
        </div>
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      </section>

      <div className="home-section">
        <SectionHead title="Latest redeem codes" href="/redeem-codes" cta="All codes" />
        {codes.length === 0 ? <p className="empty-inline">No verified codes right now. We publish a code only after checking its source.</p> : (
          <div className="code-list">
            {codes.map((code) => (
              <Link className="code-row" key={code.id} href={`/redeem-codes/${code.id}`}>
                <div><span className="card-eyebrow">{code.game.name} · {code.region || "All regions"}</span><h3>{code.title}</h3></div>
                <span className="card-arrow">View ↗</span>
              </Link>
            ))}
          </div>
        )}
        <AdBanner />

        <SectionHead title="Free Fire updates" href="/free-fire" cta="Free Fire hub" />
        {freeFire.items.length === 0 ? <p className="empty-inline">No Free Fire articles yet.</p> : <div className="card-grid">{freeFire.items.map((article, index) => <ArticleCard key={article.id} article={article} priority={index === 0} />)}</div>}

        <SectionHead title="PUBG Mobile updates" href="/pubg-mobile" cta="PUBG Mobile hub" />
        {pubg.items.length === 0 ? <p className="empty-inline">No PUBG Mobile articles yet.</p> : <div className="card-grid">{pubg.items.map((article) => <ArticleCard key={article.id} article={article} />)}</div>}

        <SectionHead title="Latest gaming guides" href="/gaming-guides" cta="All guides" />
        {guides.items.length === 0 ? <p className="empty-inline">Guides are on the way.</p> : <div className="card-grid">{guides.items.map((article) => <ArticleCard key={article.id} article={article} />)}</div>}

        <SectionHead title="Upcoming events" href="/gaming-events" cta="Event calendar" />
        {events.length === 0 ? <p className="empty-inline">No upcoming events published yet.</p> : (
          <div className="event-list">
            {events.map((event) => (
              <Link key={event.id} href={`/gaming-events/${event.slug}`} className="event-row">
                <div><span className="card-eyebrow">{event.game?.name || "Gaming event"}</span><h3>{event.title}</h3></div>
                <time dateTime={event.startDate.toISOString()}>{event.startDate.toLocaleDateString("en-US", { dateStyle: "medium" })}</time>
              </Link>
            ))}
          </div>
        )}

        <SectionHead title="Spin & Win" href="/spin-and-win" cta="Play for fun" />
        <div className="feature spin-teaser">
          <div><h3>Entertainment-first virtual points</h3><p>Spin once per cooldown to collect virtual points. Points have no cash value, outcomes are decided on our servers, and Spin &amp; Win is completely separate from advertising.</p></div>
          <Link className="button button-primary" href="/spin-and-win">Open Spin &amp; Win <span>↗</span></Link>
        </div>

        <SectionHead title="Latest giveaways" href="/giveaways" cta="All giveaways" />
        {giveaways.length === 0 ? <p className="empty-inline">No giveaways are running. We only list a giveaway once it is real, funded and has published rules.</p> : (
          <div className="event-list">
            {giveaways.map((giveaway) => (
              <Link key={giveaway.id} href={`/giveaways/${giveaway.slug}`} className="event-row">
                <div><span className="card-eyebrow">{giveaway.game?.name || "Giveaway"} · {giveaway.status === "UPCOMING" ? "Opens soon" : "Open"}</span><h3>{giveaway.title}</h3></div>
                <time dateTime={giveaway.endDate.toISOString()}>Ends {giveaway.endDate.toLocaleDateString("en-US", { dateStyle: "medium" })}</time>
              </Link>
            ))}
          </div>
        )}

        <SectionHead title="Trending articles" href="/gaming-guides" cta="More articles" />
        {trending.length === 0 ? <p className="empty-inline">Nothing trending yet.</p> : <div className="card-grid">{trending.map((article) => <ArticleCard key={article.id} article={article} />)}</div>}
      </div>
    </main>
  );
}
