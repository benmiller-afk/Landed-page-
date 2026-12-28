import type { Currency } from "./types";

export const GBP_REVENUE_BANDS = Object.freeze({
  "under-300k": "Under £300k",
  "300k-500k": "£300k–under £500k",
  "500k-1m": "£500k–under £1m",
  "1m-plus": "£1m+",
});

export const USD_REVENUE_BANDS = Object.freeze({
  "usd-under-400k": "Under $400k",
  "usd-400k-500k": "$400k–under $500k",
  "usd-500k-1m": "$500k–under $1m",
  "usd-1m-plus": "$1m+",
});

export const BELOW_MINIMUM_BANDS = new Set(["under-300k", "usd-under-400k"]);

export function revenueBands(currency: Currency): Record<string, string> {
  return currency === "USD" ? { ...USD_REVENUE_BANDS } : { ...GBP_REVENUE_BANDS };
}

export function isValidRevenueBand(currency: Currency, value: string): boolean {
  return value in revenueBands(currency);
}

export function qualificationForRevenue(band: string): "qualified" | "below_minimum" {
  return BELOW_MINIMUM_BANDS.has(band) ? "below_minimum" : "qualified";
}

export function revenueLabel(band: string): string {
  return (
    GBP_REVENUE_BANDS[band as keyof typeof GBP_REVENUE_BANDS] ??
    USD_REVENUE_BANDS[band as keyof typeof USD_REVENUE_BANDS] ??
    band
  );
}

export const CONSULTANT_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10+"] as const;
