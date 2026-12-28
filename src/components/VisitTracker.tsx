"use client";

import { useEffect } from "react";
import { currentAttribution, getVisitorId, rememberAttribution } from "@/lib/client-store";

export function VisitTracker({ pageSlug }: { pageSlug: string }) {
  useEffect(() => {
    rememberAttribution(window.location.search);
    const payload = {
      pageSlug,
      path: window.location.pathname,
      visitorId: getVisitorId(),
      attribution: currentAttribution(),
    };
    void fetch("/api/visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => undefined);
  }, [pageSlug]);
  return null;
}
