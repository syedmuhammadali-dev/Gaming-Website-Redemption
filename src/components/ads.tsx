"use client";

import Script from "next/script";
import { createContext, useContext, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

/*
 * AdSense is deliberately isolated from every reward feature (spins, points,
 * giveaways). Nothing here reads or writes user state, and no copy anywhere
 * should ask people to click or view ads. Nothing renders until the site has an
 * AdSense client id AND the visitor has accepted optional cookies, so no
 * placeholder or test ads can create invalid traffic during development.
 */
const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
const slots = {
  banner: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER,
  inArticle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE,
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR,
  responsive: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESPONSIVE,
};
const consentKey = "grh-analytics-consent";

/** Admin-controlled master switch (Site Settings), provided by the root layout. */
const AdsEnabledContext = createContext(false);
export function AdsProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return <AdsEnabledContext.Provider value={enabled}>{children}</AdsEnabledContext.Provider>;
}

function subscribe(callback: () => void) {
  window.addEventListener("grh-consent", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("grh-consent", callback);
    window.removeEventListener("storage", callback);
  };
}

function useAdConsent() {
  return useSyncExternalStore(
    subscribe,
    () => { try { return window.localStorage.getItem(consentKey) === "granted"; } catch { return false; } },
    () => false,
  );
}

export function AdSenseScript() {
  const consented = useAdConsent();
  const enabled = useContext(AdsEnabledContext);
  if (!clientId || !consented || !enabled) return null;
  return <Script id="adsense-loader" async strategy="afterInteractive" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`} crossOrigin="anonymous" />;
}

type AdUnitProps = { slot?: string; format?: string; layout?: string; className?: string; minHeight: number };

function AdUnit({ slot, format = "auto", layout, className = "", minHeight }: AdUnitProps) {
  const consented = useAdConsent();
  const enabled = useContext(AdsEnabledContext);
  const pushed = useRef(false);
  const active = Boolean(clientId && slot && consented && enabled);
  useEffect(() => {
    if (!active || pushed.current) return;
    pushed.current = true;
    try {
      ((window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle ??= []).push({});
    } catch {
      /* ad blockers or a slow script must never break the page */
    }
  }, [active]);
  if (!active) return null;
  return (
    <aside className={`ad-slot ${className}`} aria-label="Advertisement" style={{ minHeight }}>
      <small className="ad-label">Advertisement</small>
      <ins className="adsbygoogle" style={{ display: "block", minHeight }} data-ad-client={clientId} data-ad-slot={slot} data-ad-format={format} data-ad-layout={layout} data-full-width-responsive="true" />
    </aside>
  );
}

export function AdBanner() { return <AdUnit slot={slots.banner} minHeight={90} className="ad-banner" />; }
export function AdInArticle() { return <AdUnit slot={slots.inArticle} format="fluid" layout="in-article" minHeight={120} className="ad-in-article" />; }
export function AdSidebar() { return <AdUnit slot={slots.sidebar} minHeight={250} className="ad-sidebar" />; }
export function AdResponsive({ slot }: { slot?: string }) { return <AdUnit slot={slot ?? slots.responsive} minHeight={100} />; }
