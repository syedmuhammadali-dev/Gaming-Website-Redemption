import Link from "next/link";

const links = [
  ["Free Fire", "/free-fire"],
  ["PUBG Mobile", "/pubg-mobile"],
  ["Redeem Codes", "/redeem-codes"],
  ["Guides", "/gaming-guides"],
  ["Events", "/gaming-events"],
  ["Giveaways", "/giveaways"],
] as const;

export function SiteHeader() {
  return (
    <header className="public-header">
      <Link href="/" className="brand-mark"><span>GR</span> Gaming Rewards Hub</Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link className="header-icon-link" href="/search" aria-label="Search">Search</Link>
        <Link className="header-icon-link" href="/dashboard">Account</Link>
        <Link className="header-cta" href="/spin-and-win">Spin &amp; Win <span>↗</span></Link>
        <details className="mobile-menu">
          <summary aria-label="Open menu"><span aria-hidden="true">☰</span></summary>
          <nav aria-label="Mobile navigation">
            {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
            <Link href="/spin-and-win">Spin &amp; Win</Link>
            <Link href="/search">Search</Link>
            <Link href="/dashboard">Account</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
