"use client";

import { attributionFromSearch } from "./attribution";
import type { Attribution } from "./types";

const ATTR_KEY = "ttb-attribution";
const VISITOR_KEY = "ttb-visitor";
const CONFIRM_KEY = "ttb-confirmation";

export function getVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && /^[a-zA-Z0-9._-]{8,80}$/.test(existing)) return existing;
    const created = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

export function rememberAttribution(search: string): Attribution {
  const incoming = attributionFromSearch(search);
  const hasIncoming = Boolean(incoming.channel || incoming.campaign || incoming.post);
  try {
    if (hasIncoming) {
      sessionStorage.setItem(ATTR_KEY, JSON.stringify(incoming));
      return incoming;
    }
    const stored = sessionStorage.getItem(ATTR_KEY);
    if (stored) return JSON.parse(stored) as Attribution;
  } catch {
    // Ignore storage failures and keep the current labels.
  }
  return incoming;
}

export function currentAttribution(): Attribution {
  try {
    const stored = sessionStorage.getItem(ATTR_KEY);
    if (stored) return JSON.parse(stored) as Attribution;
  } catch {
    // Fall through to the current URL.
  }
  return attributionFromSearch(window.location.search);
}

export function saveConfirmation(payload: {
  title: string;
  message: string;
  backHref: string;
  at: number;
}): void {
  sessionStorage.setItem(CONFIRM_KEY, JSON.stringify(payload));
}

export function readConfirmation(): {
  title: string;
  message: string;
  backHref: string;
  at: number;
} | null {
  try {
    const raw = sessionStorage.getItem(CONFIRM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      title?: string;
      message?: string;
      backHref?: string;
      at?: number;
    };
    if (!parsed.title || !parsed.message || !parsed.at || Date.now() - parsed.at > 60 * 60 * 1000) {
      return null;
    }
    return {
      title: parsed.title,
      message: parsed.message,
      backHref: parsed.backHref || "/",
      at: parsed.at,
    };
  } catch {
    return null;
  }
}
