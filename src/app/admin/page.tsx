import { headers } from "next/headers";
import { dashboardStats, listSubmissions, requireAdmin } from "@/lib/admin";
import { publicPageList } from "@/lib/pages";
import { revenueLabel } from "@/lib/revenue";
import { sheetsEnabled } from "@/lib/sheets";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const headerList = await headers();
  const access = await requireAdmin(headerList);
  if (!access.ok) {
    const locked = access.response.status === 503;
    return (
      <main className="simple-page">
        <h1>Admin</h1>
        <p>
          {locked
            ? "Admin is locked. Set ADMIN_PASSWORD in the Vercel project environment."
            : "Sign in to view submissions. Personal data is not shown without sign-in."}
        </p>
      </main>
    );
  }

  const [stats, submissions] = await Promise.all([dashboardStats(), listSubmissions()]);
  const pages = publicPageList();
  const conversion = `${(stats.conversionRate * 100).toFixed(1)}%`;

  return (
    <main className="admin">
      <h1>Private admin</h1>
      <p className="admin-lead">
        Signed in as {access.identity.name || access.identity.email || "the owner"}.
        {access.identity.simulated
          ? " This local preview uses a simulated viewer, not a real sign-in."
          : ""}{" "}
        Submissions stay private and can be exported as CSV.
      </p>

      <div className="stat-grid">
        <div className="stat-card"><span>Visits</span><strong>{stats.visits}</strong></div>
        <div className="stat-card"><span>Sign-ups</span><strong>{stats.submissions}</strong></div>
        <div className="stat-card"><span>Conversion</span><strong>{conversion}</strong></div>
        <div className="stat-card"><span>Flagged under minimum</span><strong>{stats.flagged}</strong></div>
      </div>

      <div className="admin-actions">
        <a className="cta" href="/api/admin/export" style={{ width: "auto", margin: 0 }}>
          Export CSV
        </a>
        <a className="back-link" href="/">Back to the demo page</a>
      </div>

      <p className="muted">
        Google Sheets sync is {sheetsEnabled() ? "on" : "off"}. The system works without it.
      </p>

      <h2>Pages</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Page</th><th>Path</th><th>Template</th><th>Currency</th><th>Status</th></tr>
          </thead>
          <tbody>
            {pages.map((page) => (
              <tr key={page.slug}>
                <td>{page.title}</td>
                <td><a href={page.path}>{page.path}</a></td>
                <td>{page.template}</td>
                <td>{page.currency}</td>
                <td>{page.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Campaigns</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Source</th><th>Campaign</th><th>Post or ad</th><th>Visits</th><th>Sign-ups</th></tr>
          </thead>
          <tbody>
            {stats.campaigns.length === 0 ? (
              <tr><td colSpan={5}>No visits or sign-ups yet.</td></tr>
            ) : (
              stats.campaigns.map((row) => (
                <tr key={`${row.channel}|${row.campaign}|${row.post}`}>
                  <td>{row.channel || "direct"}</td>
                  <td>{row.campaign || "—"}</td>
                  <td>{row.post || "—"}</td>
                  <td>{row.visits}</td>
                  <td>{row.submissions}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <h2>Submissions</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th><th>Name</th><th>Email</th><th>Company</th><th>Revenue</th>
              <th>Status</th><th>Campaign</th><th>Page</th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 ? (
              <tr><td colSpan={8}>No submissions yet.</td></tr>
            ) : (
              submissions.map((row) => (
                <tr key={row.id}>
                  <td>{new Date(row.created_at).toISOString().replace("T", " ").slice(0, 16)}</td>
                  <td>{row.full_name}</td>
                  <td>{row.email}</td>
                  <td>{row.company || "—"}</td>
                  <td>{row.revenue_band ? revenueLabel(row.revenue_band) : "—"}</td>
                  <td className={row.qualification === "below_minimum" ? "flag" : undefined}>
                    {row.qualification === "below_minimum" ? "Flagged: under minimum" : row.qualification}
                  </td>
                  <td>{[row.channel, row.campaign, row.post].filter(Boolean).join(" / ") || "direct"}</td>
                  <td>{row.page_slug}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
