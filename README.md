# Take Two Brothers landing page system

Independent, reusable landing page setup for Take Two Brothers. It is separate from the current public website.

This repository contains:

- shared forms, validation and spam checks
- private lead storage
- campaign attribution and basic visit counts
- a private admin view with CSV export
- waitlist and lead-magnet templates
- one simple private demo page

Start with [GUIDE.md](./GUIDE.md). Assistants should follow [AI-INSTRUCTIONS.md](./AI-INSTRUCTIONS.md).

## Local run

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open `http://127.0.0.1:3000`.

## Later move to GitHub and Vercel

The app is a standard Next.js project. On Vercel, set `DATABASE_URL` and `ADMIN_PASSWORD`. Optional extras are `DATABASE_URL_UNPOOLED` and `GOOGLE_SHEETS_WEBHOOK_URL`. See [GUIDE.md](./GUIDE.md).
