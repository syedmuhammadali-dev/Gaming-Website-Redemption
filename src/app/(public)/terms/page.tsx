import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The rules for using Gaming Rewards Hub, including accounts, virtual points, giveaways and third-party content.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="section-page legal-page">
      <p className="eyebrow">Last updated: October 2026</p>
      <h1 className="page-title">Terms &amp;<br /><em>Conditions.</em></h1>
      <div className="prose-block">
        <p>By using Gaming Rewards Hub you agree to these terms. If you do not agree, please do not use the site.</p>
        <h2>Who we are</h2>
        <p>Gaming Rewards Hub is an independent gaming information site. We are not affiliated with, endorsed by, or sponsored by Garena, Free Fire, PUBG Mobile, Tencent, Krafton, Google or any game publisher.</p>
        <h2>Accounts</h2>
        <p>Accounts are optional. You are responsible for keeping your password confidential and for activity on your account. You must provide accurate information and may not create accounts to abuse features such as Spin &amp; Win or giveaways. We may suspend accounts that show abusive or fraudulent behaviour.</p>
        <h2>Redeem-code information</h2>
        <p>Codes are published for information only. We do not create codes, we cannot guarantee that a code works in your region or account, and codes may expire without notice. Redeem codes only through the official game channels.</p>
        <h2>Spin &amp; Win and virtual points</h2>
        <p>Spin &amp; Win is an entertainment feature. Points are virtual, have no cash value, cannot be exchanged for money, and are not a promise of in-game currency. Outcomes are decided by our servers, and limits may change. Spinning is never connected to advertising and never requires viewing or clicking an ad.</p>
        <h2>Giveaways</h2>
        <p>Any giveaway has its own published rules, eligibility, dates and number of winners. A giveaway is only offered when it is listed on the Giveaways page with those rules. Entry does not guarantee a prize. We may disqualify duplicate, automated or fraudulent entries.</p>
        <h2>Advertising</h2>
        <p>The site may display third-party advertisements. Ads are independent of every feature on the site. Please do not click ads for any reason other than genuine interest.</p>
        <h2>Content and intellectual property</h2>
        <p>Game names and logos belong to their respective owners and are referenced only to describe the content. Our original articles and design may not be copied or republished without permission.</p>
        <h2>Acceptable use</h2>
        <p>Do not attempt to bypass security, scrape the service at abusive volume, interfere with other users, or submit unlawful content.</p>
        <h2>Disclaimer and liability</h2>
        <p>The site is provided &ldquo;as is&rdquo;. To the extent permitted by law we are not liable for losses arising from the use of the site or from third-party sites and games. See also our Disclaimer.</p>
        <h2>Changes and contact</h2>
        <p>We may update these terms; the date above shows the latest revision. Questions can be sent through the Contact page.</p>
      </div>
    </main>
  );
}
