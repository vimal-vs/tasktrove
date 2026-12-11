# TaskTrove

All your tasks in one place: TaskTrove's own tasks plus tasks pulled in from the apps you already use, with due dates, reminders, and analytics that show how you're actually doing.

## Features

- **Dashboard**: open, due today, overdue, done in the last 7 days, and your completion streak; up-next and overdue lists; 14-day completion chart; per-collection progress.
- **Tasks**: priorities, notes, subtasks, tags, and links on every task. Filter by status (open, today, next 7 days, overdue, completed), collection, priority, or tag, with full-text search and several sort orders. Click any task to edit it in a side panel.
- **Collections**: group tasks by area, with progress, overdue counts, and edit/delete.
- **Calendar**: month view of due dates; add a task straight onto a day.
- **Analytics** (7d / 30d / 90d / 1y): created vs completed over time, on-time rate, average time to complete, completions by weekday, priority breakdown, completion rate by collection, most-used tags, and CSV export.
- **Integrations**: connect Google Tasks, Microsoft To Do or Notion and their lists become collections, with due dates, notes, subtasks and completion history. Imported tasks show up everywhere (dashboard, calendar, analytics, reminders), carry a source badge, can be filtered by source, and link back to the original. Syncs on a schedule, in the background while you use the app, or on demand. Todoist, Microsoft To Do, Notion, GitHub Issues and a calendar feed are on the roadmap.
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
| `CRON_SECRET` | Bearer token the cron routes must send |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Optional: Microsoft To Do integration |
| `NOTION_CLIENT_ID`, `NOTION_CLIENT_SECRET` | Optional: Notion integration |
| `INTEGRATIONS_SECRET` | Optional: key for encrypting integration tokens (defaults to `NEXTAUTH_SECRET`; changing it means users reconnect) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional: contact address on the Privacy / Terms pages |

### Google Tasks integration setup

In the Google Cloud project that owns `GOOGLE_CLIENT_ID`:

1. **APIs & Services → Library**: enable the **Google Tasks API**.
2. **OAuth consent screen → Data access**: add the scope `https://www.googleapis.com/auth/tasks` (lets TaskTrove send edits back; users who connected earlier with `tasks.readonly` are asked to reconnect).
3. While the app is in *Testing*, add each user under **Audience → Test users** (up to 100). Publishing for everyone requires Google's verification for this sensitive scope.

Users connect from **Integrations** in the app. Sign-in itself still only asks for name and email; Tasks access is requested separately when someone clicks *Connect*.

### Microsoft To Do setup

1. In the [Microsoft Entra admin center](https://entra.microsoft.com) go to **App registrations → New registration**.
2. Supported account types: **Accounts in any organizational directory and personal Microsoft accounts**.
3. Redirect URI (platform *Web*): `{NEXTAUTH_URL}/api/integrations/microsoft_todo/callback`, e.g. `http://localhost:3000/api/integrations/microsoft_todo/callback`. Add your production URL too.
4. **Certificates & secrets → New client secret**. Put the *Application (client) ID* and the secret's *Value* in `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET`.
5. **API permissions**: Microsoft Graph delegated `Tasks.ReadWrite`, `User.Read`, `offline_access` (no admin consent needed for personal accounts).

Lists become collections, steps become subtasks, and importance sets the initial priority. Graph has no deleted markers for To Do, so every sync re-reads all lists.

### Notion setup

1. At [notion.so/profile/integrations](https://www.notion.so/profile/integrations) create a **Public** integration with the *Read content*, *Update content* and *Insert content* capabilities (update and insert let TaskTrove send edits back).
2. Redirect URI: `{NEXTAUTH_URL}/api/integrations/notion/callback`.
3. Put the OAuth client ID and secret in `NOTION_CLIENT_ID` / `NOTION_CLIENT_SECRET`.

When connecting, users pick which pages and databases TaskTrove can see. Two kinds of task lists are imported:

- **To-do checkboxes in pages**: every shared page containing to-do blocks becomes a collection (searching inside toggles, columns and callouts, three levels deep). Nested to-dos become subtasks, and an `@date` mention in the line becomes the due date. Routine syncs skip pages not edited since the last sync; *Full resync* reads every page.
- **Task databases**: each shared database with a date, checkbox or status property becomes a collection: the title property is the task name, a date property (preferring names like *Due* or *Deadline*) the due date, a checkbox or a status in the *Complete* group marks it done, and *Priority* / *Notes* properties are used when present.

### How syncing works

Sync is one-way (other app → TaskTrove). For imported tasks, the other app is the source of truth for title, notes, due date, completion and list; TaskTrove-only fields (priority, tags, links) are kept. Local edits to imported fields last until the task changes there again. All providers share one import engine (`src/lib/integrations/engine.ts`); adding one means a fetcher that maps its data onto `ExternalTask`, an entry in `providers.ts`, and a case in `sync.ts` (plus `registry.ts` for OAuth providers). Tokens for non-Google providers are stored encrypted with AES-256-GCM.

## Project layout

```
src/app/page.tsx            landing page (signed-in users go to /dashboard)
src/app/privacy, src/app/terms   public legal pages
src/app/api/integrations/   OAuth connect / callback for Microsoft To Do and Notion
src/app/(app)/              signed-in app: dashboard, tasks, collections, calendar, analytics, settings
src/app/api/cron/reminders  daily reminder digest (scheduled in vercel.json)
src/app/api/cron/sync       daily sync of every connected integration
src/app/api/export          CSV / JSON export
src/lib/integrations/       provider catalogue, shared import engine, Google / Microsoft / Notion adapters, token encryption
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
