import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CookieConsent } from "@/components/cookie-consent";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="public-shell"><SiteHeader />{children}<SiteFooter /><CookieConsent /></div>;
}
