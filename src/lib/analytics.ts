export const analyticsEvents = ["page_view", "code_copy", "spin", "giveaway_entry", "article_view", "article_share"] as const;
export type AnalyticsEventName = (typeof analyticsEvents)[number];

export function trackEvent(event: AnalyticsEventName, path: string, metadata?: Record<string, string>) { if (typeof window === "undefined" || window.localStorage.getItem("grh-analytics-consent") !== "granted") return; const body = JSON.stringify({ event, path: path.slice(0, 200), metadata }); if (navigator.sendBeacon) { navigator.sendBeacon("/api/analytics", new Blob([body], { type: "application/json" })); } else { void fetch("/api/analytics", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }); } }
