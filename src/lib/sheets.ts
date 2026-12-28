import type { ValidSubmission } from "./validation";

export function sheetsEnabled(): boolean {
  return (process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() ?? "") !== "";
}

export async function syncSubmissionToSheets(submission: ValidSubmission): Promise<"synced" | "skipped" | "failed"> {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() ?? "";
  if (url === "") return "skipped";
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return "failed";
  }
  if (parsed.protocol !== "https:") return "failed";

  try {
    const response = await fetch(parsed, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        submittedAt: new Date().toISOString(),
        page: submission.pageSlug,
        formType: submission.formType,
        fullName: submission.fullName,
        company: submission.company,
        email: submission.email,
        businessOwner: submission.businessOwner,
        consultants: submission.consultants,
        revenueBand: submission.revenueBand,
        currency: submission.currency,
        qualification: submission.qualification,
        channel: submission.attribution.channel,
        campaign: submission.attribution.campaign,
        post: submission.attribution.post,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? "synced" : "failed";
  } catch {
    return "failed";
  }
}
