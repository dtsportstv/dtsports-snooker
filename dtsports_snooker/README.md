# DT Sports Snooker

The tournament platform for snooker organizers — group stage, knockout
brackets, per-table scoring (PIN-gated), public live score, broadcast-ready
OBS overlays, and player profiles with lifetime records.

Built with **Next.js 16 · React 19 · Tailwind · Supabase** and the shared
[`@dtsports/design-system`](../dtsports_design-system).

See [CHANGELOG.md](./CHANGELOG.md) for the full change history.
See [DEPLOYMENT.md](./DEPLOYMENT.md) for the step-by-step Vercel deploy guide.

```
Public surfaces
  /                          home — section cards + tournament list
  /t/[slug]                  tournament hub (Overview · Players · Groups · Matches · Bracket · Live tables)
  /players                   global player pool — search, stats, win-rate
  /players/[id]              player profile — avatar, country, lifetime record, match history
  /matches/[id]              match detail — score, per-frame grid, event log
  /live                      live tables (every active table at a glance)
  /live/[id]                 single table live view with YouTube embed
  /scoreboard/[id]           transparent OBS lower-third (drop into Browser Source)

Authenticated
  /admin                     organizer dashboard (magic-link OR password sign-in)
  /admin/me                  your account settings (name, country, phone, photo, email)
  /admin/players             global player pool with admin actions
  /admin/[slug]              tournament hub (Overview · Players · Groups · Matches · Tables · Bracket)

Operator
  /table                     pick your table
  /table/[id]                PIN-gated scoring panel (per-ball pots, fouls, frame ends)
```

---

## 1. Prerequisites

- Node 20+
- A free [Supabase](https://supabase.com) project
- The `@dtsports/design-system` package sitting at `../dtsports_design-system/`
  (it's referenced via a `file:` link in `package.json`)

## 2. Install

```bash
cd dtsports_snooker
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_…
SUPABASE_SERVICE_ROLE_KEY=sb_secret_…
ADMIN_EMAILS=you@example.com         # comma-separated allow-list
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> Supabase rolled out a new key format in late 2024. Both the legacy JWT
> keys and the new `sb_publishable_…` / `sb_secret_…` keys work; the new
> ones are recommended.

## 3. Provision the database

In the Supabase dashboard → **SQL editor**, run these in order:

1. [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
   — base schema (tournaments, players, matches, frames, events, tables),
   RLS, and the Realtime publication.
2. [`supabase/migrations/0002_groups.sql`](supabase/migrations/0002_groups.sql)
   — adds the `groups` table so admins can declare groups before any
   players join them. Backfills from existing assignments.
3. [`supabase/migrations/0003_avatars.sql`](supabase/migrations/0003_avatars.sql)
   — creates a public `avatars` storage bucket for player profile photos.
4. [`supabase/migrations/0004_user_profiles.sql`](supabase/migrations/0004_user_profiles.sql)
   — adds the `user_profiles` table for signed-in admin accounts
   (name, country, phone, avatar). Independent of the `players` table.
5. *Optional:* [`supabase/seed.sql`](supabase/seed.sql) — loads the Colorado
   Snooker Open 2026 (28 players in 7 groups, the full 42-match group-stage
   schedule, 4 tables with starter PINs `100001`–`100004`).

## 4. Configure auth

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: add `http://localhost:3000/admin/auth/callback`

For production, add your deployed URL the same way.

## 5. Run

```bash
npm run dev
```

Open <http://localhost:3000>.

### Sign-in options

- **Password** (default tab): pre-create an admin user in
  **Authentication → Users → Add user** with *Auto Confirm User* ✓ — no
  email required.
- **Magic link**: subject to Supabase's email rate limit (2/hour on the
  shared sender). Configure custom SMTP for production.
- **Bypass entirely** (dev only): with the service-role key set, run
  `node scripts/login-link.mjs you@example.com` — prints a one-time URL
  that signs you in when opened.

---

## 6. How the surfaces work

### Admin (`/admin`)
- **Tournaments list** → create new or pick existing. Each tournament has
  six tabs:
  - **Overview** — format (best-of per stage as a friendly *"Best of 5 ·
    first to 3"* dropdown), tournament status (Setup → Group stage →
    Knockout → Completed). "Public page" button jumps to the read-only
    `/t/[slug]`.
  - **Players** — alphabetical roster. Add player dialog includes country
    picker (50+ flags). Each row links to the global profile; trash icon
    removes from this tournament only.
  - **Groups** — Create group dialog (lettered A–Z, used letters
    disabled). Each group card has its own "Add player" dialog that only
    lists tournament players not yet in a group. Seed picker disables
    already-taken seeds. Delete group unassigns its players but keeps them
    on the roster.
  - **Matches** — table list with stage / score / when / Bo / table /
    status. Top-right: **Reset matches** (wipes everything and auto-
    regenerates the round-robin), **Add match** (manual). Per-row table
    assignment, Start (when assigned), View feed (completed), trash icon.
  - **Tables** — editable label, manual or auto-rotated PIN, YouTube URL,
    and an "Open scoring (operator view)" button. Public URLs listed at
    the bottom for `/live/[tableId]` and `/scoreboard/[tableId]`.
  - **Bracket** — group standings (with the Colorado Open tiebreak: match
    wins → frame diff → frames won → H2H) + **Generate group matches**
    per group + **Generate Last 16** to materialize the bracket. Knockout
    card shows an empty state until generated; afterwards lists the real
    L16 matches with scores, winner highlighting, and click-through to
    the match feed.

### Your account (`/admin/me`)
The signed-in admin's own profile — name, country, phone, profile photo,
and sign-in email. **Intentionally separate from the `players` table**:
changing your name or photo here does not touch any player record. The
email change uses Supabase's standard confirmation flow (a link is sent
to the new address; the current email keeps working until you click it).

### Player pool (`/admin/players`)
Global directory across all tournaments. **New player** dialog (country
picker, optional avatar URL). Each row links to `/players/[id]`.

### Public player profile (`/players/[id]`)
Avatar (uploaded or initials), country flag + name, lifetime metric tiles
(matches, wins, losses, win-rate, frames for/against/Δ, high break), and
full match history grouped by tournament. Admins see an **Edit profile**
button with a **photo uploader** (JPEG/PNG/WebP, 5 MB max, recommended
500 × 500). Photos land in the Supabase Storage `avatars` bucket.

### Match detail (`/matches/[id]`)
Headline score with both avatars, winner badge for completed matches,
per-frame grid, and a full scrollable event log (every pot with ball-color
dot, fouls, frame-end markers, time-stamped). Public — no auth.

### Public tournament hub (`/t/[slug]`)
Same shape as admin but view-only: Overview / Players / Groups / Matches /
Bracket / Live tables.

### Table scoring (`/table/[id]`)
1. Player or ref opens the URL on a tablet next to the table.
2. They enter the **6-digit PIN** printed on the table card.
3. Scoring panel:
   - Tap a colored ball to record a pot (running break auto-tracked)
   - `End break` hands the table to the opponent
   - `Undo last` reverses the most recent event
   - `Win frame` closes the frame, opens the next (or completes the match)
   - 4 / 5 / 6 / 7 foul buttons award points to the opponent

PINs persist until rotated. Admin can rotate randomly or type a 6-digit
PIN explicitly. PIN is stored in an HttpOnly cookie scoped to that table
for 24 h.

### Live score (`/live`)
Public, no auth. Lists every table; click for the per-table view with
embedded YouTube stream + side-by-side scoreboard + realtime event feed.
Powered by Supabase Realtime subscriptions.

### OBS overlay (`/scoreboard/[id]`)
Add as a **Browser Source** in OBS:

- **Width**: 1920 (or your stream's width)
- **Height**: 120
- **Background**: transparent (set inline by the page)

Layout: classic broadcast lower-third — `Player 1 + score | frames + table |
Player 2 + score`, lime dot on the at-table player, high-break chip in the
center block. Append `?preview=1` to test outside OBS.

---

## 7. Deployment (Vercel)

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step guide
— Git repo layout, Vercel project setup (especially Root Directory +
"include source files outside" toggle for the `file:` link), env vars,
Supabase redirect URLs, custom domain, day-2 operations, and a debug
checklist for the most common gotchas.

---

## 8. Project layout

```
dtsports_snooker/
├── app/
│   ├── page.tsx                          home — tournament list + section cards
│   ├── admin/
│   │   ├── login/                        magic-link + password sign-in
│   │   ├── auth/callback/                session exchange
│   │   ├── logout/
│   │   └── (authed)/                     gated by ADMIN_EMAILS
│   │       ├── _actions/                 server actions (tournaments, players, tables, matches, groups, me)
│   │       ├── _components/              shared admin UI (NewTournamentDialog)
│   │       ├── page.tsx                  tournaments list
│   │       ├── me/                       your account settings
│   │       ├── players/                  global player pool
│   │       └── [slug]/                   tournament hub
│   │           ├── _components/          tabs nav, format form
│   │           ├── page.tsx              overview
│   │           ├── players/              roster
│   │           ├── groups/               group cards + player picker
│   │           ├── matches/              schedule + actions
│   │           ├── tables/               PIN + YouTube + rename
│   │           └── bracket/              standings + knockout
│   ├── players/                          public — list + profile + edit
│   ├── matches/[id]/                     public — match detail with event log
│   ├── t/[slug]/                         public tournament hub (mirror of admin, view-only)
│   ├── table/                            PIN-gated operator scoring
│   ├── live/                             public realtime live score
│   └── scoreboard/[id]/                  transparent OBS lower-third
├── lib/
│   ├── snooker/                          pure scoring + standings + bracket + player-stats
│   ├── supabase/                         browser / server / service-role clients + admin-guard
│   ├── country.ts                        ISO 3166-1 alpha-2 list + flag emoji builder
│   └── youtube.ts                        URL normalizer for the embed
├── supabase/
│   ├── migrations/
│   │   ├── 0001_init.sql                 base schema + RLS + realtime
│   │   ├── 0002_groups.sql               groups declaration + backfill
│   │   ├── 0003_avatars.sql              avatars storage bucket + public read
│   │   └── 0004_user_profiles.sql        signed-in admin accounts (independent of players)
│   └── seed.sql                          Colorado Open 2026
├── scripts/
│   └── login-link.mjs                    dev: generate a magic-link URL bypassing email
├── CHANGELOG.md
└── README.md
```

---

## 9. What's next

- Auto-advance knockout: when an L16 match completes, materialize the
  matching QF slot.
- Player photo crop tool (currently expects pre-cropped 500 × 500).
- Stats: per-tournament leaderboard, high-break records per event.
- Schedule export (PDF) for the tournament director to print.
- Notifications when a player's next match is queued.
