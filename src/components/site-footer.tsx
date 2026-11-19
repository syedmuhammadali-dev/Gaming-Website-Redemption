import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";

export function SiteFooter() {
  return <footer className="public-footer"><NewsletterForm /><div><Link href="/" className="brand-mark"><span>GR</span> Gaming Rewards Hub</Link><p>Independent gaming content and verified information for players.</p></div><div className="footer-links"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/cookies">Cookies</Link><Link href="/disclaimer">Disclaimer</Link></div><p className="footer-note">Not affiliated with Garena, Free Fire, PUBG Mobile, Tencent, Krafton, or any publisher.</p></footer>;
}
