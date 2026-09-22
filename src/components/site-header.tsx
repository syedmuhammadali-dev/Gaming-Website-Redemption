import Link from "next/link";

const links = [
  ["Free Fire", "/free-fire"],
  ["PUBG Mobile", "/pubg-mobile"],
  ["Redeem Codes", "/redeem-codes"],
  ["Guides", "/gaming-guides"],
  ["Events", "/gaming-events"],
] as const;

export function SiteHeader() {
  return <header className="public-header"><Link href="/" className="brand-mark"><span>GR</span> Gaming Rewards Hub</Link><nav className="desktop-nav" aria-label="Primary navigation">{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav><Link className="header-cta" href="/spin-and-win">Spin &amp; Win <span>↗</span></Link></header>;
}
