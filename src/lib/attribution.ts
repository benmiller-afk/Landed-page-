import type { Attribution } from "./types";

const LABEL = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/;

function cleanLabel(value: string | null | undefined): string {
  const trimmed = (value ?? "").trim();
  return LABEL.test(trimmed) ? trimmed : "";
}

export function attributionFromSearch(search: string): Attribution {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return {
    channel: cleanLabel(params.get("utm_source") || params.get("source")),
    campaign: cleanLabel(params.get("utm_campaign") || params.get("campaign")),
    post: cleanLabel(params.get("utm_content") || params.get("post") || params.get("utm_term")),
  };
}

export function attributionFromUnknown(value: unknown): Attribution {
  if (!value || typeof value !== "object") {
    return { channel: "", campaign: "", post: "" };
  }
  const record = value as Record<string, unknown>;
  return {
    channel: cleanLabel(typeof record.channel === "string" ? record.channel : ""),
    campaign: cleanLabel(typeof record.campaign === "string" ? record.campaign : ""),
    post: cleanLabel(typeof record.post === "string" ? record.post : ""),
  };
}

export function campaignLink(path: string, labels: Attribution): string {
  const params = new URLSearchParams();
  if (labels.channel) params.set("utm_source", labels.channel);
  if (labels.campaign) params.set("utm_campaign", labels.campaign);
  if (labels.post) params.set("utm_content", labels.post);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
