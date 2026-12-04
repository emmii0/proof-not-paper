# PROOF, NOT PAPER — Implementation Plan

Follows `docs/CLAUDE_BUILD_PROMPTS.md`, phase by phase. Contract: `docs/PRODUCT_CONTRACT.md`. Accessibility: `docs/ACCESSIBILITY_CHECKLIST.md`.

---

## 1. Stack (versions checked 2026-12-05 via npm and official docs)

| Piece | Choice | Notes |
|---|---|---|
| Framework | Next.js 16.x, App Router, **plain JavaScript** | `npx create-next-app@latest . --js --tailwind --eslint --app` (no `--src-dir`) |
| Styling | Tailwind CSS 4.x | CSS-first config: `@import "tailwindcss"` and `@theme` tokens in `app/globals.css`; no `tailwind.config.js` |
| Database | Supabase Postgres via `@supabase/supabase-js` 2.x | Server-only client using the **secret key** |
| Hosting | Netlify (OpenNext adapter, auto-detected, zero config) | Vercel is the fallback |
| Font | Atkinson Hyperlegible Next via `next/font/google` | Self-hosted at build; no runtime request to Google |
| Testing | Playwright MCP tools + built-in browser | No Playwright npm dependency planned |

### Next.js 16 points that affect the code
- `params` and `searchParams` are **async**: `const { challengeId } = await params`.
- `middleware` is now `proxy`. We don't plan to use it.
- Turbopack is the default for dev and build. Don't add a custom webpack config.
- `next lint` is gone: `npm run lint` runs `eslint`, and `next build` no longer lints.
- Node ≥ 20.9 is required. Local machine: Node 24.16.
- Cache Components is on by default in new apps. Every page here reads live, per-request data. If it causes friction at init, turn it off in `next.config.mjs` rather than fighting it (decided in Phase 1).

### Netlify findings
- Next.js ≥ 13.5 is supported with zero configuration through the OpenNext adapter, which installs automatically. Don't pin it. No `netlify.toml` is required.
- App Router, Server Actions, Route Handlers, SSR and dynamic routes: full support.
- Env vars: set them in the Netlify UI with scopes **Builds + Functions**. `netlify.toml` values are not visible to functions at runtime.
- Only `NEXT_PUBLIC_*` values reach the browser. We define none for Supabase.

### Supabase findings
- New key types: **publishable** (`sb_publishable_…`) and **secret** (`sb_secret_…`). Legacy `anon` and `service_role` JWT keys are being deprecated in early 2027, so we use the secret key. It maps to `service_role`, which bypasses RLS.
- The secret key must never reach a browser, even on localhost. Supabase also rejects it with 401 when the request comes from a browser.
- Tables created in SQL do **not** get RLS automatically. The migration must `enable row level security` and `revoke all … from anon, authenticated` (grants are separate from RLS).
- With RLS on and no policies, the publishable/anon key can read nothing.

### Environment variables
| Name | Where | Secret? |
|---|---|---|
| `SUPABASE_URL` | `.env.local`, Netlify (Builds + Functions) | no, but kept server-only anyway |
| `SUPABASE_SECRET_KEY` | `.env.local`, Netlify (Builds + Functions) | **yes** |

No anon/publishable key is needed, because the browser never talks to Supabase.

---

## 2. File layout (planned)

```
app/
  layout.js                 html lang="en", font, skip link, header/footer
  globals.css               Tailwind import + @theme tokens
  page.js                   landing
  create/page.js            choose template / custom
  create/[template]/page.js server: load template defaults → <ChallengeForm>
  published/[challengeId]/page.js  reads one-time cookie, shows both links
  c/[challengeId]/page.js   server: load published challenge → <CandidateFlow>
  e/[challengeId]/page.js   server: verify key → submissions list
  e/[challengeId]/s/[submissionId]/page.js  server: verify key → <ReviewForm>
  not-found.js
  actions.js                'use server': publishChallenge, submitResponse, saveReview
components/                 Button, Field, TextArea, Alert, ErrorSummary, CopyLink,
                            CriterionResult, StepHeading, ChallengeSlip, ChallengeForm,
                            CandidateFlow, ReviewForm
lib/
  templates.js              the 3 templates (plain data)
  validate.js               shared limits + validators (used on client for messages, on server as authority)
  db.js                     import 'server-only'; Supabase client + all queries (Phase 1: in-memory mock with same API)
  employerKey.js            import 'server-only'; generate, hash, verify (timingSafeEqual)
supabase/migrations/0001_init.sql
.env.example
```

- `lib/db.js` is the only module that touches data. Phase 1 builds it as a clearly labelled in-memory mock. Phase 2 swaps the internals for Supabase and keeps the same function names.
- `server-only` (a tiny official package that makes the build fail if a server module is imported by client code) is the one extra dependency planned for the server modules. It needs your OK in Phase 2.

### Request flow and access checks
| Action | Server check |
|---|---|
| `publishChallenge(form)` | validate; generate key; insert as `published` with hash; set an http-only, 10-minute cookie holding the plain key; redirect to `/published/[id]` |
| `/published/[id]` | read the cookie for this id, then delete it; if missing: "This page can only be shown once. Use the employer link you saved." |
| `/c/[id]` | id is a valid uuid and the challenge exists and is published; select only public columns (never `employer_key_hash`) |
| `submitResponse({id, challengeId, label, response})` | validate; challenge published; insert with the client-made uuid; on unique conflict, return success (idempotent) |
| `/e/[id]?key=` | verify key against the hash; list submissions where `challenge_id = id` |
| `/e/[id]/s/[sid]?key=` | verify key; load the submission **where id = sid and challenge_id = id** |
| `saveReview({challengeId, key, submissionId, results, feedback})` | verify key; check the submission belongs to the challenge; validate result values against the challenge's criterion ids; upsert on `submission_id` |

- Every page with a key in the URL sends `Referrer-Policy: no-referrer` (set via `headers()` in `next.config.mjs`).
- Every page also has `<meta name="robots" content="noindex">`.

---

## 3. Design system

### Concept: the work slip
The subject is practical work, not credentials. The memorable element is the **challenge slip**: the task shown as a job ticket handed across a counter. It has a solid ledger-green header band carrying the role, the task body on white, and a turmeric tab marking "What the employer will look at" with the criteria. The candidate sees it while writing, and the employer sees the same slip beside the answer, so both sides look at the same object. Everything else stays quiet: a cool paper background, one typeface, generous spacing, no cards-for-everything, no gradients, no shadows except a single 1px edge on the slip.

Revisions made against generic defaults: I rejected a cream background with a serif display and clay accent, a SaaS card grid, and all-caps eyebrow labels. Instead: a cool paper background, one hyperlegible sans family (chosen for the accessibility brief, not decoration), and color used to mean something (green = action/meets, turmeric = criteria, indigo = needs evidence).

### Colors
| Token | Hex | Use | Contrast |
|---|---|---|---|
| `ink` | `#1B2A3A` | body text, headings, focus ring | 13.6:1 on paper |
| `muted` | `#4A5A66` | secondary text, hints | 6.6:1 on paper |
| `paper` | `#F5F7F6` | page background | — |
| `white` | `#FFFFFF` | slip body, inputs | — |
| `ledger` | `#1E5B4F` | primary buttons, slip band, links, "Meets" | 7.3:1 on paper; white on it 7.9:1 |
| `ledger-tint` | `#E3EFEA` | "Meets" chip background, success alert | ledger on it 6.7:1 |
| `turmeric` | `#F2B632` | criteria tab, highlight marks (never text color) | ink on it 8.0:1 |
| `rule` | `#6B7A80` | input borders, dividers that matter | 4.5:1 on white (≥3:1 needed) |
| `amber` / `amber-tint` | `#7A4F00` / `#FBEFD3` | "Partially meets" | 6.2:1 |
| `indigo` / `indigo-tint` | `#34488A` / `#E6EAF6` | "Needs further evidence" | 7.2:1 |
| `danger` / `danger-tint` | `#A8261D` / `#FBE9E7` | errors | 6.1:1 (7.1:1 on white) |

### Type
- **Atkinson Hyperlegible Next** for everything (weights 400, 600, 700), falling back to `system-ui, sans-serif`. It was designed by the Braille Institute to keep letterforms distinct for low-vision readers.
- Scale (major third from an 18px base, in rem so it follows browser zoom):
  - `text-sm` 1rem (16px): hints and meta only, never body
  - `text-base` 1.125rem (18px): body, line height 1.6
  - `text-lg` 1.375rem (22px): lead text, field labels for main questions
  - `text-xl` 1.75rem (28px): h2, line height 1.25
  - `text-2xl` 2.25rem (36px): h1 on inner pages
  - `text-3xl` 2.75rem (44px): landing h1 only, weight 700, tracking -0.01em
- Measure: prose at most `65ch`. Sentence case everywhere. No all-caps labels.

### Spacing, layout, radii
- 4px base: 4, 8, 12, 16, 24, 32, 48, 64.
- Single column, left aligned, max width 44rem for forms and reading. The employer review uses two columns at ≥ 1024px (slip + answer on the left, rubric on the right) and a single column below that.
- Radii follow hierarchy: inputs and buttons 6px, slip 12px, status chips full pill.

```
Candidate (mobile)            Employer review (desktop)
┌──────────────────────┐      ┌───────────────────────┬──────────────────┐
│ ▓ Customer service   │      │ ▓ Customer service    │ Criterion 1      │
│ Reply to a customer… │      │ task (collapsed)      │ ( ) Meets        │
│ instructions         │      │───────────────────────│ ( ) Partially    │
│ ▌What we look at     │      │ Candidate answer      │ ( ) Needs evid.  │
│ ▌1. … 2. … 3. …      │      │ (full text, 65ch)     │ Comment ______   │
├──────────────────────┤      │                       │ … ×4             │
│ Name or ref (opt.)   │      │                       │ Overall feedback │
│ Your answer  [    ]  │      │                       │ [ Save review ]  │
│ [Review my answer]   │      └───────────────────────┴──────────────────┘
└──────────────────────┘
```

### Components and states
- **Button**: min height 48px, padding 12px 20px, weight 600, 18px.
  - Primary: ledger background, white text; hover is a darker ledger `#174A40`.
  - Secondary: white background, 2px ink border, ink text.
  - Text link: ledger color, underlined.
  - Disabled/working: `aria-disabled`, label changes ("Saving…"), opacity is not the only cue.
- **Focus** (all interactive elements): `outline: 3px solid ink; outline-offset: 2px`.
- **Field**: label above (600, 18px), then hint (muted, 16px), then input (white, 2px `rule` border, radius 6, padding 12px, min height 48px), then error text (danger, with "Error:" prefix hidden visually but spoken). Invalid state: 2px danger border + error text.
- **Radio option (rubric)**: a full-width row of at least 48px with a 2px rule border. Selected: 2px border in the result's color, tinted background, icon + label. Icons: ✓ check (meets), ◐ half (partial), ? (needs evidence).
- **Alert**: tinted background, 4px left bar in the matching color, icon, bold title, and text. Variants: success (ledger), error (danger), info (indigo). Static, never auto-dismissed.
- **Status chip**: pill with a word label ("Reviewed", "Not reviewed yet"), not color alone.
- **Copy link**: read-only text field showing the full URL (wraps) + a "Copy link" button, then "Link copied" in a `role="status"` region.

### Motion
Only one moment: the copy button's label changes to "Copied" for 2 seconds while the status text stays. No entrance animations. `prefers-reduced-motion` disables any transition.

---

## 4. Phase schedule

| Phase | Output | Done when |
|---|---|---|
| 0 | These docs | User reviews the contract and route plan |
| 1A | create-next-app, minimal landing, Git, GitHub, Netlify deploy | Deployed URL loads `/` and `/c/test` |
| 1B | All screens, components, `lib/db.js` mock, templates | Screens browser-checked at mobile and desktop widths |
| 2 | Migration SQL, Supabase `db.js`, key logic, actions wired | Create → submit → review persists against the real database |
| 3 | End-to-end and negative checks, custom challenge with a second industry | PASS/FAIL checklist all PASS |
| 4 | Accessibility audit against the checklist | Critical/high issues fixed |
| 5 | Security review | No secrets in the bundle, isolation verified |
| 6 | Production verification | Full flow passes on the deployed URL |
| 7 | README, demo script, final QA | Handoff report |

## 5. Things you must do yourself
1. **Phase 1:** create an empty GitHub repository, and connect it to Netlify (step-by-step instructions will be given). The GitHub CLI and MCP aren't available here, so pushing uses plain `git` with your credentials.
2. **Before Phase 2:** create a Supabase project. Copy the Project URL and a **secret** key into `.env.local` yourself (never into chat). Run `supabase/migrations/0001_init.sql` in the Supabase SQL editor.
3. **Phase 2/6:** add the same two variables in Netlify → Site configuration → Environment variables, with scopes Builds and Functions.
