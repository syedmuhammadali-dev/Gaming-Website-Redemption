"use client";

import { useEffect } from "react";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";

/** Fires one consent-gated analytics event per mount. Renders nothing. */
export function TrackView({ event, path }: { event: AnalyticsEventName; path: string }) {
  useEffect(() => { trackEvent(event, path); }, [event, path]);
  return null;
}
