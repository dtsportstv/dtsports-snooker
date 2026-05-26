# Changelog

All notable changes to **DT Sports Snooker** are tracked here. Format is
loosely based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [SemVer](https://semver.org).

Until 1.0.0 ships, minor versions can include breaking schema changes —
each entry calls out any migration files you need to run.

---

## [Unreleased]

_Nothing yet._

---

## [0.6.5] — 2026-05-26 — Hoist design-system runtime deps for Vercel

### Fixed
- **Vercel `Module not found` errors** for `@radix-ui/*`,
  `class-variance-authority`, `clsx`, `lucide-react`, and `tailwind-merge`
  when compiling `dtsports_design-system/src/components/*.tsx`. Root cause:
  on Vercel, `npm install` against a `file:../dtsports_design-system` link
  did not always pull in the design-system's own `dependencies` —
  behavior that works fine locally but is unreliable under the constraints
  of Vercel's build environment (cwd inside the Root Directory; folder
  copy semantics; missed postinstall in some configurations).

### Changed
- **[package.json](package.json)** — every runtime dep that the
  design-system pulls in is now also listed directly in
  `dtsports_snooker/dependencies`: 16 `@radix-ui/*` packages,
  `class-variance-authority`, `clsx`, `tailwind-merge`. `lucide-react`
  and `sonner` were already declared. This makes the install
  deterministic: npm always materializes those packages in
  `dtsports_snooker/node_modules/`, regardless of how the `file:` link
  behaves on the host. The `file:` link still exists so SWC's
  `transpilePackages` can compile the design-system's source.
- Regenerated `package-lock.json` against the new dependency set.

### Why duplicate, not workspace?
A proper npm-workspaces conversion (one root `package.json` declaring
`workspaces: ["dtsports_snooker", "dtsports_design-system"]`) is the
"right" solution long-term, but requires moving both folders under a
shared parent with its own `package.json` and reworking how Vercel finds
the build target. Hoisting runtime deps into the consumer is the
lowest-friction fix that ships today.

---

## [0.6.4] — 2026-05-26 — Deploy via vercel.json (sibling package + repo subfolder)

### Added
- **`vercel.json`** at the repo root (parent of both `dtsports_snooker/`
  and `dtsports_design-system/`) — drives the Vercel build with explicit
  `installCommand` / `buildCommand` / `outputDirectory`. Eliminates the
  need to set Vercel's "Root Directory" or toggle "Include source files
  outside of the Root Directory in the Build Step" (which has been
  moved/renamed/hidden in recent Vercel UI updates).

### Changed
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — replaced the Vercel UI-toggle
  instructions with the `vercel.json` recipe. Updated cheat-sheet
  checklist. Kept the legacy toggle as a fallback note in the
  troubleshooting section.

### Why
Vercel's Root Directory feature works for single-app repos but is awkward
for our shape (Next.js app + sibling package via `file:` link). The
`vercel.json` approach is more declarative, version-controlled, and not
subject to UI changes in the Vercel dashboard.

---

## [0.6.3] — 2026-05-26 — Fix Vercel build (design-system transitive deps)

### Fixed
- **Vercel build failing** with `Module not found: class-variance-authority` /
  `clsx` / `lucide-react` / `@radix-ui/*` / `tailwind-merge` when SWC
  compiles `../dtsports_design-system/src/components/*.tsx`. Root cause: on
  Vercel, `npm install` only ran in `dtsports_snooker/`, leaving the sibling
  design-system folder without its own `node_modules`. Module resolution
  from inside the design-system source files couldn't find the transitive
  deps.

### Added
- **`postinstall` script** in `package.json` that automatically runs
  `npm install --no-save --no-audit --no-fund` inside
  `../dtsports_design-system/` after the main install completes. Fixes
  Vercel builds without requiring manual steps.

### Changed
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — added a new gotcha entry covering
  the symptom + the postinstall fix in case the script is ever removed.

---

## [0.6.2] — 2026-05-25 — Deployment guide

### Added
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — step-by-step Vercel deploy guide
  covering the full path from local checkout to live production:
  pre-flight checklist, Git repo layout (both folders in one repo because
  of the `file:` design-system link), Vercel project creation with the
  critical *"include source files outside Root Directory"* toggle,
  environment variables, Supabase redirect URL configuration, custom
  domain setup, post-deploy verification, day-2 operations (pushing
  changes, running migrations, rolling back), cost notes for Vercel +
  Supabase free vs. paid tiers, and a debug section for the 8 most
  common gotchas (module-not-found, magic-link redirects, RLS on storage,
  TS errors, realtime not firing, email rate limits).
- A printable cheat-sheet checklist at the bottom for one-glance reference.

### Changed
- **README §7** now points at `DEPLOYMENT.md` instead of duplicating the
  4-line summary — keeps the deploy steps in a single source of truth.

---

## [0.6.1] — 2026-05-25 — Tournament roster flag consistency

### Changed
- **Tournament roster** (`/admin/[slug]/players`) now shows the flag + 2-letter
  ISO code (e.g. 🇺🇸 US) instead of the full country name. Matches the global
  player pool (`/admin/players`) and the public players list (`/players`) so
  the metadata line is uniform across all player-listing surfaces.

---

## [0.6.0] — 2026-05-25 — Signed-in user profiles

**Migrations**: [`0004_user_profiles.sql`](supabase/migrations/0004_user_profiles.sql)

### Added
- **`user_profiles` table** — one row per Supabase auth user, with
  `full_name`, `country`, `phone`, `avatar_url`. FK to `auth.users(id)`
  with cascade delete. RLS: each user can read/insert/update only their
  own row.
- **Account settings page** at `/admin/me` — the signed-in admin can
  manage their name, country (50+ flagged options), phone, and profile
  photo from one form. Photo upload reuses the `avatars` bucket under
  `avatars/users/{userId}/{timestamp}.{ext}` so it doesn't collide with
  the players' folder (`avatars/players/…`).
- **Email change flow** — separate form at the bottom of the settings
  page. Triggers Supabase Auth's standard confirmation flow: the new
  email gets a verification link; sign-in stays on the current email
  until the link is clicked. Surfaces a success Alert with the address
  the link was sent to.
- **Sidebar email** is now a link to `/admin/me`.

### Notes
- **The user profile is intentionally _not_ synced with the `players`
  table.** Updating your name/photo here does not change a player
  record anywhere on the platform, and vice versa. They're two
  independent concepts on purpose:
  - `user_profiles` → the organizer's / admin's account
  - `players` → the people who actually play matches

---

## [0.5.0] — 2026-05-25 — Quality of life polish

**Migrations**: [`0003_avatars.sql`](supabase/migrations/0003_avatars.sql)

### Added
- **Player profile photo upload** — admins can upload a JPEG/PNG/WebP image
  (≤ 5 MB) from the Edit profile dialog. Files land in the new public
  `avatars` Supabase Storage bucket at
  `avatars/players/{playerId}/{timestamp}.{ext}`. Timestamping avoids CDN
  cache stickiness on re-uploads. Helper text recommends a square 500×500
  image. ([`uploadPlayerAvatar`](app/admin/(authed)/_actions/players.ts))
- **Flag + ISO country code** display (e.g. 🇺🇸 US) on the player pool and
  `/players` list — tighter than the full country name.
- **Format dropdowns** on the tournament Overview replace the stepper input
  for each round (Group / L16 / QF / SF / Final). Shows
  *"Best of N · first to X"* options for 1, 3, 5, 7, 9, 11, 13, 15, 17, 19.
- **Status labels** humanized in the tournament status `Select` (`Group stage`
  instead of `group_stage`).
- **Home page** — tournament list section (top 6 most-recent tournaments) with
  link to `/t/[slug]`. Section cards reorganized: icon + title on row 1,
  description on row 2.

### Changed
- **Dialog padding** — every dialog now wraps form fields in `DialogBody` so
  inputs no longer butt up against the dialog edges. The footer keeps its
  tinted background + top border for a clear action region.
- **Back-link placement** on player profile moved to the top of the page,
  matching the pattern used on `/live/[id]` and other detail pages.
- **Bracket page** uses a 2-column grid (was 1 / 2 / 3 cols at breakpoints).

### Fixed
- `pg_policies` lookup in [`0001_init.sql`](supabase/migrations/0001_init.sql)
  used the non-existent `polname` column — corrected to `policyname`.

---

## [0.4.0] — 2026-05-25 — Group UX overhaul + admin operations

**Migrations**: [`0002_groups.sql`](supabase/migrations/0002_groups.sql)

### Added
- **`groups` table** — declarations live independently of player assignments
  so an admin can spin up Group A *before* anyone's in it. Backfilled from
  existing `tournament_players.group_label` values so seeded tournaments
  retain their groups.
- **Groups admin tab redesign** (`/admin/[slug]/groups`):
  - **Create group** button → dialog with a `Select` of unused letters A–Z
    (used letters disabled in-place).
  - One card per group with member list; **Add player to group** dialog
    only lists tournament players who aren't already in another group —
    no double-assignment risk.
  - Seed picker uses `Select` (1–8); taken seeds are disabled in-place.
  - Delete group with `ConfirmAction` — unassigns players, keeps them on
    the roster.
- **Players admin tab** is now roster-only — alphabetical list with country,
  group, seed, W/L/win-rate. Add-player dialog includes country picker;
  trash icon removes from this tournament (keeps global profile).
- **Add match dialog** (admin matches tab) — pick stage, group, both
  players, best-of, optional scheduled time.
- **Delete match** with `ConfirmAction` — wipes the match, frames, and
  events.
- **Reset matches** button — wipes every match for the tournament
  (group + knockout + frames + events) and auto-regenerates the
  round-robin for every existing group. Status returns to `group_stage`.
  Players, groups, tables, and PINs are untouched.
- **Generate group matches** button (per group, on Bracket tab) — round-robin
  pairings for every group with ≥ 2 players. Idempotent.
- **Generate Last 16** button materializes knockout matches from the live
  group standings (Colorado Open tiebreak). Sets tournament `status` to
  `knockout`. **Clear & regenerate** appears once you've generated.
- **Inline rename** for tables — table label is now an editable `Input`;
  blur or Enter saves.
- **Manual 6-digit PIN entry** for tables (alongside the existing Rotate
  button) — type 6 digits, Save lights up only when valid and different.
- **"Open scoring (operator view)"** button on each table card → opens
  `/table/[id]` in a new tab for the table operator.
- **"View feed"** button on completed matches in admin → opens
  `/matches/[id]`.
- **Score column** on admin matches table — shows `X – Y` for live /
  completed matches; the score on completed matches is a link to the
  match feed.

### Changed
- **Knockout bracket card** shows a clean empty state ("Knockout hasn't
  started yet") instead of speculative preview pairings. Once you click
  **Generate Last 16**, the card switches to listing the real matches
  with scores, winner highlighting, and click-through to the match feed.
- **Disabled table dropdown** for completed/forfeit matches — only shows
  the assigned table label as plain text.
- **"Add match"** moved out of the Card header into a top-right action bar
  alongside the **Reset matches** button.

---

## [0.3.0] — 2026-05-25 — Players, tournament hub, match detail

### Added
- **Public player profile** at `/players/[id]` — avatar, country flag,
  lifetime record cards (matches / wins / losses / win-rate / frames for/
  against / Δ / high-break), match history grouped by tournament with
  links to opponent profiles and individual match feeds.
- **Public players list** at `/players` — searchable list of every player
  on the platform with country, matches, W-L, win %, high break.
- **Admin player pool** at `/admin/players` — same list with admin actions.
- **New player dialog** (admin) — adds to the global pool with country
  picker (flag emojis); redirects to the new profile on save.
- **Edit profile dialog** (admin) — name, country (`Select` of 50+ ISO
  countries with flag emojis), avatar URL (paste-only at this stage);
  delete button with native confirm.
- **Public match detail** at `/matches/[id]` — headline score with both
  avatars, winner badge, per-frame grid (with high-break per frame), full
  scrollable event log (pots with ball-color dots, fouls, frame-end), and
  back link to the tournament's matches page.
- **Public tournament hub** at `/t/[slug]` with tabs: Overview / Players /
  Groups / Matches / Bracket / Live tables. Mirrors admin but read-only.
- **"Public page"** button on every admin tournament header opens
  `/t/[slug]` in a new tab.
- **Country library** ([`lib/country.ts`](lib/country.ts)) — 50 most-common
  ISO 3166-1 alpha-2 codes with names; `flagEmoji()` builder using regional
  indicator code points (no images, no CDN).
- **Player stats library** ([`lib/snooker/player-stats.ts`](lib/snooker/player-stats.ts))
  — `computePlayerRecord` + `winRatePct` helpers for the profile aggregates.

### Changed
- Home page lists tournaments at the top (linking to `/t/[slug]`) when at
  least one exists.
- Admin sidebar "Player pool" link now points at `/admin/players` (was a
  404 before).
- Players & groups split into **two separate tabs** in both admin
  (`/admin/[slug]/players` + `/groups`) and public (`/t/[slug]/players` +
  `/groups`) navs. Players tab = roster management; Groups tab = group
  structure.

---

## [0.2.0] — 2026-05-25 — Auth resilience

### Added
- **Password sign-in** tab on `/admin/login` alongside magic link — bypasses
  Supabase's email rate limit when needed. Magic link is kept as a fallback
  tab.
- **`scripts/login-link.mjs`** — one-off Node script that generates a
  magic-link URL via the service role (no email sent). Useful when SMTP
  isn't configured.

### Changed
- Sign-in flow handles the new Supabase API key format (`sb_publishable_…` /
  `sb_secret_…`) which Supabase rolled out in late 2024.

---

## [0.1.0] — 2026-05-25 — Initial scaffold

The first cut shipped four working surfaces, end-to-end, with the
Colorado Snooker Open 2026 wired in as seed data.

**Migrations**: [`0001_init.sql`](supabase/migrations/0001_init.sql),
[`seed.sql`](supabase/seed.sql)

### Added
- **Admin (`/admin`)** — magic-link login (Supabase Auth, allowlist via
  `ADMIN_EMAILS`). Multi-tournament. Tournament hub with tabs: Overview
  (format / status), Players & groups (drag-style assignment via inline
  cells), Matches (assign to table + start), Tables (PIN rotation +
  YouTube URL), Bracket (live group standings + auto-seeded L16 preview).
- **Table scoring (`/table/[id]`)** — 6-digit PIN gate (HttpOnly cookie,
  24h scoped to that table). Per-ball pot scoring (red + 6 colors), running
  break, end-break, foul (4–7), undo, and win-frame. Realtime Supabase
  subscriptions keep both sides synced.
- **Live score (`/live`, `/live/[id]`)** — public per-table view with
  embedded YouTube stream + side-by-side scoreboard + realtime event feed
  (pots with ball-color dots, fouls, frame wins).
- **OBS scoreboard (`/scoreboard/[id]`)** — transparent lower-third
  overlay (1920 × 120). Lime dot marks the at-table player; running high
  break chip. `?preview=1` shows a label outside the OBS canvas.
- **Snooker domain library** ([`lib/snooker/`](lib/snooker)) — pure-TS ball
  values, frame replay (running break + at-table tracking), Colorado Open
  tiebreak ranking, 16-slot bracket seeding.
- **Colorado Snooker Open 2026 seed** — 28 players in 7 groups of 4, all 42
  group matches with dates/times, 4 starter tables (PINs `100001`–`100004`),
  Bo3/3/5/7/9 format per the official rulebook.
- **Design system integration** — uses `@dtsports/design-system` via a
  `file:` link to a sibling folder. Next.js `outputFileTracingRoot` set
  so Turbopack follows the symlink across project boundaries.

### Tech stack
- Next.js 16 (App Router, Turbopack) · React 19 · Tailwind 3 · TypeScript 5
- Supabase (Postgres · Auth · Realtime · Storage)
- Shared `@dtsports/design-system` package (forest+lime brand)

---

[Unreleased]: #unreleased
[0.6.5]: #065--2026-05-26--hoist-design-system-runtime-deps-for-vercel
[0.6.4]: #064--2026-05-26--deploy-via-verceljson-sibling-package--repo-subfolder
[0.6.3]: #063--2026-05-26--fix-vercel-build-design-system-transitive-deps
[0.6.2]: #062--2026-05-25--deployment-guide
[0.6.1]: #061--2026-05-25--tournament-roster-flag-consistency
[0.6.0]: #060--2026-05-25--signed-in-user-profiles
[0.5.0]: #050--2026-05-25--quality-of-life-polish
[0.4.0]: #040--2026-05-25--group-ux-overhaul--admin-operations
[0.3.0]: #030--2026-05-25--players-tournament-hub-match-detail
[0.2.0]: #020--2026-05-25--auth-resilience
[0.1.0]: #010--2026-05-25--initial-scaffold
