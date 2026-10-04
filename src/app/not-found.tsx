import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <div className="public-shell">
      <SiteHeader />
      <main className="section-page not-found-page">
        <p className="eyebrow">Error 404</p>
        <h1 className="page-title">This page<br /><em>is out of range.</em></h1>
        <p className="page-intro">The page you are looking for may have moved, expired or never existed. Try one of these instead.</p>
        <div className="not-found-actions">
          <Link className="button button-primary" href="/">Back to home <span>↗</span></Link>
          <Link className="button button-quiet" href="/redeem-codes">Redeem codes</Link>
          <Link className="button button-quiet" href="/gaming-guides">Guides</Link>
          <Link className="button button-quiet" href="/search">Search</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
