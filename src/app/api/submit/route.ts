import { sql } from "@/lib/db";
import { thankYouCopy } from "@/lib/pages";
import { clientIp, hashIp, json, sameOriginWrite, tooManyRequests } from "@/lib/security";
import { syncSubmissionToSheets } from "@/lib/sheets";
import { parseSubmission } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginWrite(request)) {
    return json({ error: "Request refused." }, 403);
  }
  const ipHash = await hashIp(clientIp(request));
  if (await tooManyRequests(`submit:${ipHash}`, 8, 60)) {
    return json({ error: "Please wait a moment before trying again." }, 429);
  }

  const body = await request.json().catch(() => null);
  const parsed = parseSubmission(body);
  if (!parsed.ok) {
    if (parsed.error === "spam") {
      return json({ status: "saved" });
    }
    return json({ error: parsed.error }, 400);
  }

  const existing = await sql<{ id: string }>("select id from submissions where id = $1", [parsed.value.id]);
  const copy = thankYouCopy(parsed.value.pageSlug, parsed.value.qualification);

  if (existing[0]) {
    return json({
      status: "saved",
      submissionId: parsed.value.id,
      qualification: parsed.value.qualification,
      thankYouTitle: copy.title,
      thankYouMessage: copy.message,
    });
  }

  const sheetsStatus = await syncSubmissionToSheets(parsed.value);
  await sql(
    `insert into submissions (
      id, page_slug, form_type, full_name, company, email, business_owner, consultants,
      revenue_band, currency, qualification, channel, campaign, post, visitor_id, sheets_status
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
    [
      parsed.value.id,
      parsed.value.pageSlug,
      parsed.value.formType,
      parsed.value.fullName,
      parsed.value.company,
      parsed.value.email,
      parsed.value.businessOwner,
      parsed.value.consultants,
      parsed.value.revenueBand,
      parsed.value.currency,
      parsed.value.qualification,
      parsed.value.attribution.channel,
      parsed.value.attribution.campaign,
      parsed.value.attribution.post,
      parsed.value.visitorId,
      sheetsStatus,
    ],
  );

  return json({
    status: "saved",
    submissionId: parsed.value.id,
    qualification: parsed.value.qualification,
    thankYouTitle: copy.title,
    thankYouMessage: copy.message,
  });
}
