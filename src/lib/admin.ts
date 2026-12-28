import { sql } from "./db";
import type { SubmissionRow } from "./types";

export { requireAdmin } from "./admin-auth";
export type { AdminViewer } from "./admin-auth";

export async function listSubmissions(): Promise<SubmissionRow[]> {
  return sql<SubmissionRow>(
    `select id, created_at, page_slug, form_type, full_name, company, email, business_owner,
            consultants, revenue_band, currency, qualification, channel, campaign, post,
            visitor_id, sheets_status
     from submissions
     order by created_at desc
     limit 1000`,
  );
}

export type CampaignStat = {
  channel: string;
  campaign: string;
  post: string;
  visits: number;
  submissions: number;
};

export async function dashboardStats() {
  const [visitTotal] = await sql<{ count: string }>("select count(*)::text as count from visits");
  const [submissionTotal] = await sql<{ count: string }>("select count(*)::text as count from submissions");
  const [qualifiedTotal] = await sql<{ count: string }>(
    "select count(*)::text as count from submissions where qualification = 'qualified'",
  );
  const [flaggedTotal] = await sql<{ count: string }>(
    "select count(*)::text as count from submissions where qualification = 'below_minimum'",
  );
  const campaigns = await sql<CampaignStat>(
    `select
        coalesce(nullif(v.channel, ''), s.channel, '') as channel,
        coalesce(nullif(v.campaign, ''), s.campaign, '') as campaign,
        coalesce(nullif(v.post, ''), s.post, '') as post,
        coalesce(v.visits, 0)::int as visits,
        coalesce(s.submissions, 0)::int as submissions
     from (
       select channel, campaign, post, count(*) as visits
       from visits
       group by channel, campaign, post
     ) v
     full outer join (
       select channel, campaign, post, count(*) as submissions
       from submissions
       group by channel, campaign, post
     ) s
     on v.channel = s.channel and v.campaign = s.campaign and v.post = s.post
     order by submissions desc, visits desc`,
  );
  const visits = Number(visitTotal?.count ?? 0);
  const submissions = Number(submissionTotal?.count ?? 0);
  return {
    visits,
    submissions,
    qualified: Number(qualifiedTotal?.count ?? 0),
    flagged: Number(flaggedTotal?.count ?? 0),
    conversionRate: visits === 0 ? 0 : submissions / visits,
    campaigns,
  };
}
