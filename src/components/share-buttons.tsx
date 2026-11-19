"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const encoded = encodeURIComponent(`${title} — ${url}`);
  async function copy() {
    await navigator.clipboard.writeText(url);
    trackEvent("article_share", window.location.pathname, { method: "copy" });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  async function share() {
    trackEvent("article_share", window.location.pathname, { method: "native" });
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    await copy();
  }
  return <div className="share-row" aria-label="Share article"><span>Share this guide</span><button type="button" className="share-button" onClick={share}>{copied ? "Copied" : "Share"}</button><button type="button" className="share-button" onClick={copy}>Copy link</button><a className="share-button" href={`https://wa.me/?text=${encoded}`} target="_blank" rel="noreferrer" onClick={() => trackEvent("article_share", window.location.pathname, { method: "whatsapp" })}>WhatsApp</a><a className="share-button" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" onClick={() => trackEvent("article_share", window.location.pathname, { method: "x" })}>X</a></div>;
}
