import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "How Gaming Rewards Hub uses cookies and similar technologies, and how to control them.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <main className="section-page legal-page">
      <p className="eyebrow">Your choices</p>
      <h1 className="page-title">Cookie<br /><em>information.</em></h1>
      <div className="prose-block">
        <h2>Essential cookies</h2>
        <p>If you sign in, we set a secure, HTTP-only session cookie so we can recognise your account. It expires automatically. Without it, sign-in cannot work.</p>
        <h2>Consent preference</h2>
        <p>We store your cookie choice in your browser so we do not ask again on every visit.</p>
        <h2>Advertising cookies</h2>
        <p>Advertising is only loaded after you have given consent, and only once advertising has been enabled for the site. Our advertising partner, Google AdSense, may use cookies to serve and measure ads. You can learn more and manage ad personalisation in Google&rsquo;s ad settings.</p>
        <h2>Analytics</h2>
        <p>We record a small number of anonymous events (such as page views and code copies) to understand which content is useful. We do not store your IP address or any account details with these events.</p>
        <h2>Managing cookies</h2>
        <p>You can delete or block cookies in your browser settings. Blocking essential cookies will stop sign-in from working. More detail is in our <Link href="/privacy">Privacy Policy</Link>.</p>
      </div>
    </main>
  );
}
