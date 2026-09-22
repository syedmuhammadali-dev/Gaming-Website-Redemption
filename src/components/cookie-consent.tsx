"use client";

import { useSyncExternalStore } from "react";

const consentKey = "grh-analytics-consent";
export function CookieConsent() { const choice = useSyncExternalStore((callback) => { window.addEventListener("grh-consent", callback); return () => window.removeEventListener("grh-consent", callback); }, () => window.localStorage.getItem(consentKey), () => "denied"); function choose(value: "granted" | "denied") { window.localStorage.setItem(consentKey, value); window.dispatchEvent(new Event("grh-consent")); } if (choice !== null) return null; return <aside className="consent-banner" aria-label="Cookie preferences"><div><strong>Privacy choices</strong><p>We use essential cookies for the site and optional anonymous analytics to improve content. Advertising is not active by default.</p></div><div className="consent-actions"><button type="button" onClick={() => choose("denied")}>Decline optional</button><button className="button button-primary" type="button" onClick={() => choose("granted")}>Accept optional</button></div></aside>; }
