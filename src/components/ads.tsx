import Script from "next/script";

const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export function AdSenseScript() { return clientId ? <Script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`} crossOrigin="anonymous" /> : null; }

export function AdResponsive({ slot }: { slot: string }) { if (!clientId) return null; return <div className="ad-slot" aria-label="Advertisement"><ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={clientId} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" /></div>; }
