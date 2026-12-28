import { sql } from "./db";
import { thankYouCopy } from "./pages";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function confirmationForSubmission(id: string | undefined): Promise<{
  title: string;
  message: string;
  backHref: string;
  confirmed: boolean;
}> {
  if (!id || !UUID.test(id)) {
    return {
      title: "Thank you.",
      message: "If you have just sent a form, the details were saved.",
      backHref: "/",
      confirmed: false,
    };
  }
  const rows = await sql<{ page_slug: string; qualification: string }>(
    "select page_slug, qualification from submissions where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row) {
    return {
      title: "Thank you.",
      message: "If you have just sent a form, the details were saved.",
      backHref: "/",
      confirmed: false,
    };
  }
  return { ...thankYouCopy(row.page_slug, row.qualification), confirmed: true };
}
