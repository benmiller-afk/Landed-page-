# Instructions for an AI assistant

Use British English. Keep copy simple and direct. Do not invent testimonials, client names or statistics.

Never modify `https://taketwobrothers.co.uk/`, its domain, or its existing waiting list. Never send test submissions to the live site.

Keep this app private unless Ben asks to make it public.

## Create a new page

1. Copy `src/content/templates/waitlist.json` or `src/content/templates/lead-magnet.json`.
2. Save it as `src/content/pages/<slug>.json`.
3. Give it a unique `slug` and `path`.
4. Import the file in `src/lib/pages.ts` and add it to the `pages` list.
5. Use only copy Ben supplied or copy already approved from the current site.
6. Leave draft pages marked as drafts.
7. For a US-dollar waiting-list page, set `"currency": "USD"`.

The waiting-list form already asks the qualifying questions, supports GBP and USD revenue bands, and flags UK businesses under £300k instead of discarding them.

## Preview

1. Run `env -u DATABASE_URL npm run dev`.
2. Open the page on desktop and a narrow mobile width.
3. Submit a test form with clearly fake details.
4. Open `/admin` and confirm the sign-up, campaign labels and flag if relevant.
5. Export CSV and confirm the test row is present.
6. Delete local test data afterwards by removing `.pglite/` while the dev server is stopped.

Campaign test link:

`/?utm_source=linkedin&utm_campaign=preview-test&utm_content=post-1`

## Publish

1. Commit the change.
2. Push the branch.
3. Publish or update the private preview on Grok Build.
4. Ask Ben to review it before any public launch.

Do not create external accounts or buy anything.

## Roll back

1. Restore the previous commit for the page files.
2. Restart the preview.
3. Show Ben the restored page.
4. Do not roll back unrelated work.

If a published preview is wrong, republish the restored version.

## Admin and data

- Only the signed-in owner should see submissions.
- Never put personal data in public pages, logs or client-side files.
- CSV export is `/api/admin/export` and requires sign-in.
- Google Sheets sync stays off unless `GOOGLE_SHEETS_WEBHOOK_URL` is set.

## Portability

Keep the project as a standard Next.js app so it can run on GitHub and Vercel. On Vercel, set `DATABASE_URL` and `ADMIN_PASSWORD`. Optional extras are `DATABASE_URL_UNPOOLED` and `GOOGLE_SHEETS_WEBHOOK_URL`.
