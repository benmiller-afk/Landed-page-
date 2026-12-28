import type { SubmissionRow } from "./types";
import { revenueLabel } from "./revenue";

function cell(value: unknown): string {
  const text = value == null ? "" : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function submissionsToCsv(rows: SubmissionRow[]): string {
  const header = [
    "submitted_at",
    "page",
    "form_type",
    "full_name",
    "company",
    "email",
    "business_owner",
    "consultants",
    "revenue_band",
    "revenue_label",
    "currency",
    "qualification",
    "channel",
    "campaign",
    "post",
    "sheets_status",
  ];
  const lines = [header.join(",")];
  for (const row of rows) {
    lines.push(
      [
        new Date(row.created_at).toISOString(),
        row.page_slug,
        row.form_type,
        row.full_name,
        row.company,
        row.email,
        row.business_owner,
        row.consultants,
        row.revenue_band,
        revenueLabel(row.revenue_band),
        row.currency,
        row.qualification,
        row.channel,
        row.campaign,
        row.post,
        row.sheets_status,
      ]
        .map(cell)
        .join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}
