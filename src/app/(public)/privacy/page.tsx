import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Gaming Rewards Hub handles account, security, content, analytics, and advertising data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="section-page legal-page">
      <p className="eyebrow">Your information</p>
      <h1 className="page-title">Privacy,<br /><em>plainly stated.</em></h1>
      <p className="page-intro">This policy explains what Gaming Rewards Hub collects, why we use it, and the choices available to visitors and account holders.</p>
      <div className="prose-block">
        <p><strong>Last updated: November 20, 2026</strong></p>
        <h2>Information we collect</h2>
        <p>When you create an account, we collect the email address, display name, and password hash needed to provide authentication and account features. We never store your password in readable form.</p>
        <p>When you use the platform, we may collect security and operational records such as sign-in attempts, moderation actions, reward transactions, giveaway entries, and audit events. We collect only the information needed to operate and protect the service.</p>
        <h2>How we use information</h2>
        <p>We use information to authenticate users, enforce roles and safety controls, deliver account features, administer virtual points and giveaways, respond to reports, prevent abuse, and improve the reliability of the platform.</p>
        <p>Optional analytics are collected only after consent. Analytics are limited to product events such as page views, article views, code copies, spins, and giveaway entries. We do not sell personal information.</p>
        <h2>Advertising and cookies</h2>
        <p>Authentication and essential preference cookies may be required for the site to work. Optional analytics and advertising technologies are loaded only when enabled through the consent experience and configured by the site owner.</p>
        <p>Third-party advertising providers, including Google AdSense when enabled, may use cookies or similar technologies according to their own policies. Advertising is separate from virtual points, spins, redeem codes, and giveaway eligibility. We never ask users to click ads to receive rewards.</p>
        <h2>Sharing and service providers</h2>
        <p>We may share limited information with infrastructure and service providers that help us host the website, operate the database, store uploaded media, provide analytics, or deliver advertising. Providers receive only the information needed for their service and must handle it according to their applicable terms.</p>
        <p>We may disclose information when required by law, to protect users and the platform, or to investigate fraud, abuse, security incidents, or violations of our terms.</p>
        <h2>Retention and security</h2>
        <p>We retain information for as long as needed to provide the service, meet legitimate operational or legal needs, resolve disputes, and enforce agreements. Retention periods can vary by record type.</p>
        <p>We use access controls, hashed passwords, role checks, rate limits, audit logs, secure sessions, and transport security. No internet service can guarantee absolute security, so please do not submit passwords, payment details, or sensitive personal information in public content or reports.</p>
        <h2>Your choices</h2>
        <p>You can decline optional analytics through the consent banner, update your profile, change your password, and request help with account information. You can also disable cookies through your browser, although essential account features may stop working.</p>
        <p>For privacy questions, corrections, or account requests, use the contact address published on our <a href="/contact">Contact page</a>. We may need to verify your request before making changes.</p>
        <h2>Children and changes</h2>
        <p>The platform is intended for a general gaming audience and is not designed to knowingly collect information from children in violation of applicable law. If you believe a child has provided personal information, contact us so we can review and remove it where appropriate.</p>
        <p>We may update this policy as the platform changes. The revised version will be posted on this page with a new update date.</p>
      </div>
    </main>
  );
}
