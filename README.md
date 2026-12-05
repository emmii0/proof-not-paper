# proof-not-paper
Accessible, skills-based assessment for fairer hiring.

Employers set a short practical task; candidates show what they can do without a CV; employers review the work against a transparent rubric. Built for the Softcom '27 Inclusion and Accessibility track.

> Status: in development. Full architecture, accessibility notes and limitations will be documented here before submission.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without database settings the app runs on an in-memory demo store and shows a "Demo mode" banner. Nothing is saved permanently in that mode.

## Database setup (Supabase)

1. Create a project at https://supabase.com/dashboard.
2. In the dashboard, open **SQL Editor → New query**, paste the whole of `supabase/migrations/0001_init.sql`, and click **Run**. It creates the three tables, turns on Row Level Security with no public policies, and removes public access grants.
3. Copy `.env.example` to `.env.local` and fill in:
   - `SUPABASE_URL`: from **Project Settings → Data API** (Project URL).
   - `SUPABASE_SECRET_KEY`: from **Project Settings → API Keys → Secret keys** (starts with `sb_secret_`).
4. Restart `npm run dev`. The "Demo mode" banner disappears when the database is in use.

Both variables are server-only. Never give them a `NEXT_PUBLIC_` prefix, and never commit `.env.local`.

## Access model (demo level)

- The browser never talks to Supabase; all data access goes through Next.js server code using the secret key.
- Publishing a challenge creates two links: a candidate link (`/c/<id>`, can only read the task and submit) and a private employer link (`/e/<id>?key=…`, can list and review that challenge's answers).
- Only a SHA-256 hash of the employer key is stored. It is checked with a constant-time comparison on every employer request.
- **The employer link is demo-level access, not a login.** Anyone who has the link can see and review that challenge's answers, and the key sits in the URL, so it can end up in browser history and hosting logs. Treat it like a password and don't share it. Links cannot be revoked or rotated yet. Real employer accounts and login are future work.
- Pages send `Referrer-Policy: no-referrer` (so the key isn't passed to other sites) and are marked `noindex`.
- There is no rate limiting yet.

## Checks

```bash
npm run build
npm run lint
npm run selfcheck   # employer-key and validation logic
```

## Docs

- `docs/PROJECT_SPEC.md`: specification
- `docs/PRODUCT_CONTRACT.md`: what the MVP promises
- `docs/ACCESSIBILITY_CHECKLIST.md`
- `docs/IMPLEMENTATION_PLAN.md`
