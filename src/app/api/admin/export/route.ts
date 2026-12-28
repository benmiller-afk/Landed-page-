import { listSubmissions, requireAdmin } from "@/lib/admin";
import { submissionsToCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const rows = await listSubmissions();
  return new Response(submissionsToCsv(rows), {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="take-two-submissions.csv"',
      "cache-control": "private, no-store",
    },
  });
}
