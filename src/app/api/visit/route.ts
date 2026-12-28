import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { clientIp, hashIp, json, sameOriginWrite, tooManyRequests } from "@/lib/security";
import { parseVisit } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginWrite(request)) {
    return json({ error: "Request refused." }, 403);
  }
  const ipHash = await hashIp(clientIp(request));
  if (await tooManyRequests(`visit:${ipHash}`, 60, 10)) {
    return json({ error: "Please wait a moment." }, 429);
  }
  const body = await request.json().catch(() => null);
  const parsed = parseVisit(body);
  if (!parsed.ok) {
    return json({ error: "Visit not recorded." }, 400);
  }
  await sql(
    `insert into visits (id, page_slug, path, visitor_id, channel, campaign, post)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      randomUUID(),
      parsed.value.pageSlug,
      parsed.value.path,
      parsed.value.visitorId,
      parsed.value.attribution.channel,
      parsed.value.attribution.campaign,
      parsed.value.attribution.post,
    ],
  );
  return json({ status: "recorded" });
}
