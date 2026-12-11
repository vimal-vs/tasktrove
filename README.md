# TaskTrove

All your tasks in one place: TaskTrove's own tasks plus tasks pulled in from the apps you already use, with due dates, reminders, and analytics that show how you're actually doing.

## Features

- **Dashboard**: open, due today, overdue, done in the last 7 days, and your completion streak; up-next and overdue lists; 14-day completion chart; per-collection progress.
- **Tasks**: priorities, notes, subtasks, tags, and links on every task. Filter by status (open, today, next 7 days, overdue, completed), collection, priority, or tag, with full-text search and several sort orders. Click any task to edit it in a side panel.
- **Collections**: group tasks by area, with progress, overdue counts, and edit/delete.
- **Calendar**: month view of due dates; add a task straight onto a day.
- **Analytics** (7d / 30d / 90d / 1y): created vs completed over time, on-time rate, average time to complete, completions by weekday, priority breakdown, completion rate by collection, most-used tags, and CSV export.
- **Integrations**: connect Google Tasks and its lists become collections, with due dates, notes, subtasks and completion history. Imported tasks show up everywhere (dashboard, calendar, analytics, reminders), carry a source badge, can be filtered by source, and link back to the original. Syncs on a schedule, in the background while you use the app, or on demand. Todoist, Microsoft To Do, Notion, GitHub Issues and a calendar feed are on the roadmap.
- **Daily reminder email**: one digest per user each morning, with tasks due today in *their* timezone plus anything overdue from the past week. Users can opt out in Settings.
- **Settings**: timezone, reminder opt-out, theme (light / dark / system), and CSV/JSON export of all your data.
- **Keyboard**: `N` creates a new task and `Ctrl/⌘ K` opens the command menu (pages, collections, tags, actions).

## Stack

Next.js 14 (App Router, server actions) · NextAuth (Google) · Prisma + PostgreSQL · Tailwind + Radix/shadcn UI · Recharts · Resend + React Email.

## Getting started

```bash
npm install            # also runs `prisma generate`
cp .env.sample .env    # then fill in the values below
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `NEXTAUTH_SECRET` | Session encryption secret |
| `NEXTAUTH_URL` | Public base URL; also used for links in emails |
| `RESEND_API_KEY` | Sends welcome and reminder emails (emails are skipped if unset) |
| `EMAIL_FROM` | Sender, e.g. `TaskTrove <noreply@yourdomain.com>` |
| `CRON_SECRET` | Bearer token the reminder cron must send |

### Google Tasks integration setup

In the Google Cloud project that owns `GOOGLE_CLIENT_ID`:

1. **APIs & Services → Library**: enable the **Google Tasks API**.
2. **OAuth consent screen → Data access**: add the scope `https://www.googleapis.com/auth/tasks.readonly`.
3. While the app is in *Testing*, add each user under **Audience → Test users** (up to 100). Publishing for everyone requires Google's verification for this sensitive scope.

Users connect from **Integrations** in the app. Sign-in itself still only asks for name and email; Tasks access is requested separately when someone clicks *Connect*.

Sync is one-way (Google → TaskTrove). For imported tasks, Google is the source of truth for title, notes, due date, completion and list; TaskTrove-only fields (priority, tags, links) are kept. Local edits to imported fields last until the task changes in Google again. Adding a provider means a fetcher plus a snapshot-apply step like `src/lib/integrations/google-tasks.ts`, registered in `providers.ts` and `sync.ts`.

## Project layout

```
src/app/page.tsx            landing page (signed-in users go to /dashboard)
src/app/(app)/              signed-in app: dashboard, tasks, collections, calendar, analytics, settings
src/app/api/cron/reminders  daily reminder digest (scheduled in vercel.json)
src/app/api/cron/sync       daily sync of every connected integration
src/app/api/export          CSV / JSON export
src/lib/integrations/       provider catalogue, Google token handling, Google Tasks sync engine
src/actions/                server actions (tasks, collections, settings), all scoped to the signed-in user
src/lib/queries.ts          read-side queries for every page
src/lib/dates.ts            timezone-aware date helpers
src/components/             app shell, tasks, collections, dashboard, analytics, ui (shadcn)
src/middleware.ts           requires a session for app routes
```

## Reminders cron

`vercel.json` calls `GET /api/cron/sync` daily at 03:00 UTC and `GET /api/cron/reminders` at 03:30 UTC (09:00 IST), so reminders include freshly imported tasks. Both require `Authorization: Bearer $CRON_SECRET`. To trigger one locally:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/reminders
```
