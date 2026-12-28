# Guide for Ben

This is your independent landing page system. It does not change the current Take Two Brothers website.

You do not need to edit code yourself. Ask an assistant in plain English, then review the private preview.

## What is ready now

- One private demo page that shows the form working
- Shared waiting-list and lead-magnet templates
- Sign-ups saved privately
- Campaign labels saved with each visit and sign-up
- Visit and conversion counts
- A private admin page with CSV export
- Optional Google Sheets sync, switched off until you want it

The demo page is only there to prove the system works. It is not a finished free-trial landing page.

## How to ask for a new page

Say what you want in plain English, for example:

> Create a draft waiting-list page at `/spring-trial`. Use the waiting-list template. Keep the current qualifying questions. Do not invent testimonials.

The assistant should:

1. Copy a template
2. Create the page
3. Show you a private preview
4. Publish only when you ask
5. Roll back if you do not like the change

## How to preview

Open the private preview link and check the page on a computer and a phone.

Use test details only. Then open **Admin** to confirm the sign-up was saved.

Campaign links look like this:

`/?utm_source=linkedin&utm_campaign=spring-trial&utm_content=post-12`

## How to publish

Keep the app private while you review it. A private preview can be opened only by you, after sign-in.

Do not make it public until you are ready for prospects to use it.

## How to roll back

Ask the assistant:

> Roll back the last page change.

The assistant should restore the previous version and show you the preview again.

## Admin

Open `/admin` after sign-in.

You can:

- see visits, sign-ups and conversion
- see which post or ad a sign-up came from
- see UK businesses under £300k flagged, not lost
- export submissions as CSV

Personal data is not shown on the public pages.

## Vercel

Set these environment variables on the Vercel project:

- `DATABASE_URL` — Postgres connection string
- `DATABASE_URL_UNPOOLED` — optional direct Postgres URL for migrations
- `ADMIN_PASSWORD` — password for `/admin` and CSV export; the username is `admin`
- `GOOGLE_SHEETS_WEBHOOK_URL` — optional Google Sheets webhook

The build command stays `npm run build` (`next build && node scripts/migrate.mjs`). If neither database URL is set yet, the build still finishes and prints a warning. Set `DATABASE_URL` before using the live app. If `ADMIN_PASSWORD` is missing on Vercel, `/admin` stays locked.

## What I still need from you

- Review the private demo and say whether the setup is right
- Confirm when you want a real landing page written
- Confirm the real offer copy before any page is shared
- Keep this preview private until you are ready
- Decide later whether to switch on Google Sheets
- Decide later whether to move the project to GitHub and Vercel

Do not send test sign-ups to the current live website.
