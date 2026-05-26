# Deployment guide — DT Sports Snooker

Step-by-step Vercel deploy from a fresh laptop. Reading time ~10 min;
deploying time ~15 min the first time.

## 0 · What you're deploying

A Next.js 16 app that depends on a sibling `@dtsports/design-system` folder
via a `file:` link. That sibling has to ship along with the snooker app to
Vercel, which means **both folders go in the same Git repo**.

The runtime stack:
- **Vercel** — Next.js hosting (the snooker app)
- **Supabase** — Postgres, Auth, Storage, Realtime (already set up earlier)

You do **not** need to touch Supabase again unless you change schema.

---

## 1 · Pre-flight checklist

Run these locally before pushing anything:

```bash
cd dtsports_snooker
npx tsc --noEmit           # must be clean (ignore design-system warnings)
npm run build              # must produce a .next/ folder without errors
```

If `npm run build` fails locally, it will fail on Vercel — fix first.

Also confirm:

- [ ] `.env.local` is **not** committed (check `.gitignore`)
- [ ] Supabase migrations [`0001_init.sql`](supabase/migrations/0001_init.sql),
  [`0002_groups.sql`](supabase/migrations/0002_groups.sql),
  [`0003_avatars.sql`](supabase/migrations/0003_avatars.sql), and
  [`0004_user_profiles.sql`](supabase/migrations/0004_user_profiles.sql)
  have been run in your Supabase project
- [ ] Auth → Users has at least one admin account (so you can sign in to
  the deployed app immediately)

---

## 2 · Put both folders in one Git repo

Vercel can only deploy from a Git repo, and our `file:` link means the
design-system has to ship with us.

### Option A · One repo containing both `apps/` folders (recommended)

```bash
cd "/Users/dannytran/Library/CloudStorage/Dropbox/DT Sports TV/apps"

# Init a repo at the apps level so it sees both folders as siblings
git init
git branch -m main

# .gitignore at the apps level
cat > .gitignore <<'EOF'
node_modules/
.next/
.env
.env.local
.DS_Store
*.tsbuildinfo
.vercel/
EOF

git add .
git commit -m "Initial commit: dtsports_snooker + dtsports_design-system"
```

Then create an empty repo on GitHub (call it `dtsports-platform` or
similar), and push:

```bash
git remote add origin https://github.com/YOUR_GH_USERNAME/dtsports-platform.git
git push -u origin main
```

> **Heads-up.** Don't accidentally commit the `dtsports_league` or
> `dtsports_stream` siblings if they have secrets. Either move them out
> first or list them in `.gitignore`.

### Option B · GitHub web UI

If you prefer the browser:
1. New repo on GitHub (private is fine — Vercel reads private repos).
2. Drag `dtsports_design-system/` and `dtsports_snooker/` into the repo.
3. Make sure `node_modules/` and `.env.local` are excluded.

Either way, the resulting repo on GitHub should look like:

```
dtsports-platform/
├── .gitignore
├── vercel.json                       ← see §3a
├── dtsports_design-system/
│   ├── src/
│   ├── package.json
│   └── …
└── dtsports_snooker/
    ├── app/
    ├── lib/
    ├── package.json
    └── …
```

---

## 3 · Create the Vercel project

1. Go to <https://vercel.com/new>.
2. **Import Git Repository** → pick the repo you just pushed.
3. Vercel will detect Next.js. **Don't deploy yet** — click "Configure".

### 3a · Use `vercel.json` (recommended)

The cleanest way to build a Next.js subfolder + a sibling package is to
**not** set Vercel's Root Directory at all and let a `vercel.json` at the
repo root drive the build.

Add this file to the repo root (alongside both `dtsports_*` folders) and
commit it:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "installCommand": "cd dtsports_snooker && npm install",
  "buildCommand": "cd dtsports_snooker && npm run build",
  "outputDirectory": "dtsports_snooker/.next"
}
```

In Vercel project settings:
- **Root Directory**: leave as default (`.` / empty)
- Framework / Install / Build / Output: leave as defaults — `vercel.json`
  overrides them

The `installCommand` runs in `dtsports_snooker/`, which triggers our
[`postinstall`](package.json) script to install the design-system's deps
too. The build sees both folders because there's no Root Directory
restriction.

### Configure → Build & Output Settings

Defaults are fine when you're using `vercel.json` — the JSON file wins:
- Framework Preset: **Next.js**
- Build Command: (overridden by `vercel.json`)
- Output Directory: (overridden by `vercel.json`)
- Install Command: (overridden by `vercel.json`)

### Configure → Environment Variables

Paste in the same vars from your `.env.local`. **Use production values**,
not localhost.

| Key | Value | Environment |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://jlqqtlsgefvvchhizmrr.supabase.co` | All |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_…` | All |
| `SUPABASE_SERVICE_ROLE_KEY` | `sb_secret_…` (the rotated one) | All |
| `ADMIN_EMAILS` | `you@example.com,partner@example.com` | All |
| `NEXT_PUBLIC_SITE_URL` | `https://your-vercel-url.vercel.app` *(temp; update after first deploy)* | Production |

> Mark `SUPABASE_SERVICE_ROLE_KEY` as **Sensitive** so Vercel doesn't show
> it in build logs. ⚠️ Never paste this into client code or commit it.

Click **Deploy**. First build takes ~2 min.

---

## 4 · After the first deploy

Vercel hands you a URL like `https://dtsports-platform-abc123.vercel.app`.

### 4a · Update `NEXT_PUBLIC_SITE_URL`

Vercel → **Project Settings → Environment Variables** → edit
`NEXT_PUBLIC_SITE_URL` to the real deployed URL → **Redeploy** (Deployments
tab → … menu → Redeploy).

This makes magic-link emails point at the right host.

### 4b · Add the redirect URL to Supabase

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL**: `https://your-vercel-url.vercel.app`
- **Redirect URLs** (add): `https://your-vercel-url.vercel.app/admin/auth/callback`

Save. Without this, magic-link sign-ins will redirect to localhost and 404.

### 4c · (Optional) Custom domain

If you have a domain (e.g. `snooker.dtsports.tv`):

1. Vercel → **Project Settings → Domains** → Add `snooker.dtsports.tv`
2. Vercel will give you DNS records to add at your registrar (CNAME or
   A record).
3. After DNS propagates, Vercel auto-issues an SSL cert (~1–5 min).
4. **Update Supabase** redirect URLs again to include the new domain:
   - `https://snooker.dtsports.tv/admin/auth/callback`
5. **Update `NEXT_PUBLIC_SITE_URL`** to the custom domain → redeploy.

---

## 5 · Verify the deployed app

Visit your URL and walk through:

- [ ] `/` loads — section cards + tournament list
- [ ] `/admin/login` — sign in with password (faster than magic link)
- [ ] Sidebar shows your email at the bottom; click → `/admin/me` loads
- [ ] `/admin` lists tournaments
- [ ] `/admin/colorado-open-2026` opens (or whatever tournament you seeded)
- [ ] `/admin/colorado-open-2026/tables` shows tables with PINs
- [ ] Open a `/table/[id]` URL in a private tab → PIN unlock works
- [ ] `/live` → public scoreboard renders
- [ ] `/scoreboard/[tableId]?preview=1` → transparent overlay shows
- [ ] `/players` → public player pool loads

If anything 500s, check **Deployments → [latest] → Functions → Logs**.

---

## 6 · Day-2 operations

### Pushing changes

```bash
git add .
git commit -m "..."
git push origin main
```

Vercel auto-deploys every push to `main`. Each push gets its own preview
URL; merges to `main` go to production.

### Running new migrations

Whenever a new `supabase/migrations/00XX_*.sql` lands:

1. Open Supabase dashboard → **SQL editor**
2. Paste the SQL → **Run**

Vercel doesn't run migrations for you. The pattern: ship the migration in
git, then manually apply in Supabase before (or right after) the deploy
lands.

> For a smoother flow long-term: install the Supabase CLI locally and use
> `supabase db push` against a linked project. Skip for now.

### Watching for errors

- **Vercel → Logs**: function invocations, build errors
- **Supabase → Logs**: auth events, DB queries, storage events

### Rolling back

Vercel keeps every deployment. Bad release? **Deployments → [previous
good deploy] → … → Promote to Production**. Live again in seconds.

---

## 7 · Cost notes

- **Vercel Hobby** (free) is fine for a single tournament. Limits: 100 GB
  bandwidth/month, no custom domain on free Hobby — wait, custom domains
  *are* free; commercial use is not. For a tournament charging entry
  fees, you may need Vercel **Pro** ($20/mo) for ToS reasons.
- **Supabase Free**: 500 MB DB, 1 GB storage, 50K monthly active users,
  500K Realtime messages/month. More than enough for a single 28-player
  tournament. Upgrade to **Pro ($25/mo)** once you have 5+ active
  tournaments or want daily backups.
- **No other infra costs** — everything else is free until you hit those
  tiers.

---

## 8 · Common gotchas & fixes

### "Module not found: @dtsports/design-system"
Vercel can't see the sibling `dtsports_design-system/` folder. Two fixes:
- **Easiest**: use `vercel.json` at the repo root (see §3a) and clear
  the Root Directory setting in Vercel.
- **Legacy**: if you set Root Directory to `dtsports_snooker`, toggle
  **"Include source files outside of the Root Directory in the Build
  Step"** below the Root Directory input (Vercel hides this for some
  accounts — `vercel.json` is more reliable).

### "Module not found: @radix-ui/react-dialog" (or class-variance-authority, clsx, tailwind-merge, lucide-react…)
The design-system's transitive deps weren't materialized in
`dtsports_snooker/node_modules/`. Fixed in v0.6.5 by listing every
runtime dep directly in `dtsports_snooker/package.json` so npm always
installs them regardless of how the `file:` link behaves on the host.
If you see this again, confirm those entries are still in `dependencies`
(@radix-ui/*, class-variance-authority, clsx, tailwind-merge).

### Magic link redirects to `localhost:3000`
`NEXT_PUBLIC_SITE_URL` still points at localhost. Update it in
**Project Settings → Environment Variables** → redeploy.

### Magic link "Invalid redirect URL"
Add `https://yourdomain/admin/auth/callback` to Supabase **Auth → URL
Configuration → Redirect URLs**.

### Avatar upload fails with "new row violates row-level security policy"
The `avatars` Supabase Storage bucket exists, but the policy isn't
attached. Re-run [`0003_avatars.sql`](supabase/migrations/0003_avatars.sql)
in the SQL editor — it's idempotent.

### `/admin` redirects in a loop
You're not in `ADMIN_EMAILS`. Add yourself in Vercel env vars → redeploy.

### TypeScript build error during deploy
We set `typescript.ignoreBuildErrors: true` in `next.config.mjs` so this
shouldn't happen — but if you removed that, deploy will fail on the
design-system source. Either restore the flag or install design-system
deps inside its folder (see `next.config.mjs` comment for context).

### Realtime not working in production
Confirm the `supabase_realtime` publication includes the tables you're
subscribing to. Run [`0001_init.sql`](supabase/migrations/0001_init.sql)
again — the bottom of that file adds tables to the publication. Idempotent.

### Email rate limit
Supabase default sender allows 2 magic-link emails per hour. For
production, configure custom SMTP: **Supabase → Authentication → Emails →
SMTP Settings**. Resend (free 100/day) or SendGrid both work.

---

## 9 · Cheat-sheet checklist

Print this:

```
[ ] Local: tsc clean, build clean, env vars set
[ ] Add vercel.json at repo root (see §3a)
[ ] Push both folders (snooker + design-system) + vercel.json to one GitHub repo
[ ] Vercel: Import repo
[ ] Vercel: Leave Root Directory empty (vercel.json drives the build)
[ ] Vercel: Paste 5 env vars (mark service-role as Sensitive)
[ ] Vercel: Deploy
[ ] Supabase: Update Site URL + Redirect URLs to Vercel URL
[ ] Vercel: Update NEXT_PUBLIC_SITE_URL → redeploy
[ ] Open the URL, sign in, verify the 9 checks in §5
[ ] (Optional) Add custom domain → update Supabase + NEXT_PUBLIC_SITE_URL again
```

You're live.
