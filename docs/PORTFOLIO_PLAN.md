# Fair Review Implementation Plan

> **For agentic workers:** use superpowers:executing-plans or superpowers:subagent-driven-development. Do one phase at a time, then stop and wait for the user.

**Goal:** Turn Proof, Not Paper from a form-and-list MVP into a tool for reviewing work samples fairly: several people judge the same answer without seeing the name or each other's opinions, disagreements are shown and settled with a written reason, and the candidate gets feedback.

**Architecture:** Same Next.js app, with all database access still in server code. Supabase Auth replaces the secret employer link. The fairness rules live in small pure functions, and the database enforces the ones that must survive simultaneous requests.

**Tech stack:** Next.js 16.5 (App Router, plain JavaScript), Tailwind 4, Supabase, Netlify, `node:test`, Playwright, GitHub Actions.

**Spec:** the "What we are building" section below. It extends `docs/PRODUCT_CONTRACT.md`, which stays true except where this file says otherwise.

---

## What we are building

**One-line pitch:** *Two people can read the same answer and disagree. Most hiring tools hide that. This one shows it and makes you explain your decision.*

| Rule | Detail |
|---|---|
| Panel size | The owner picks 1, 2 or 3 reviewers when creating a challenge (default 2). It locks on publishing, like the criteria. |
| Blind | Until the panel is complete, everyone, including the owner, sees "Candidate 3", not the name. |
| Independent | Reviewers see only "1 of 2 reviews in" until the panel is complete. Then all reviews and the name appear together. |
| Final | A submitted review can't be changed. Drafts can. All criteria must be rated before submitting. |
| Any member can fill a slot | If a reviewer disappears, the owner invites someone else. Nobody is assigned a fixed slot. |
| Disagreement | Shown per criterion, in words. The owner records a final result and must give a reason wherever reviewers differed. |
| Feedback | The candidate has a private link. The owner chooses when to release results and writes the notes the candidate sees. |

### Agreement labels

"Needs further evidence" means *can't tell yet*, not *bad*, so results are never turned into numbers or averaged.

| Label | When |
|---|---|
| `agree` | All reviewers chose the same result |
| `split` | At least one chose `meets` and at least one chose `needs_evidence` |
| `close` | Any other mix |

The only totals shown are plain counts, such as "Reviewers agreed on 3 of 4 criteria".

### Still out of scope

AI scoring, rankings, overall scores, CV parsing, uploads, tracking, email notifications, billing, organisation-wide teams. Membership is per challenge.

---

## Decisions for you

| # | Decision | Recommended | Why |
|---|---|---|---|
| 1 | How employers sign in | **GitHub** | Supabase's built-in email only reaches your own team's addresses, at 2 emails an hour, so email login needs a separate mail service. GitHub login needs neither. Google can be added later the same way. |
| 2 | Old secret employer links | **Retire them** | Two access systems doubles the security surface. Old data stays in the database but can't be opened in the app. Check first that nothing there matters. |
| 3 | New packages | **Approve** | `@supabase/ssr` for login. For tests only: `@playwright/test`, `@axe-core/playwright`, `@electric-sql/pglite`. |

---

## Global constraints

- Plain JavaScript, no TypeScript. No new packages beyond decision 3 without asking.
- The browser never talks to Supabase directly. No `NEXT_PUBLIC_` variables. Secrets go only in `.env.local` and Netlify, never in chat or git.
- RLS stays on with no policies. Every new table gets explicit `service_role` grants, because new Supabase projects don't grant them (see `0002_service_role_grants.sql`).
- Never edit an applied migration; add a new one.
- Never update a row in `challenges`: the lock trigger rejects it.
- WCAG 2.2 AA is the target, never a claim. New screens follow `docs/ACCESSIBILITY_CHECKLIST.md`: 48px targets, no meaning by color alone, no overflow at 320px.
- Files tested with plain Node can't use `@/` or extensionless imports. Keep rule files import-free, like `lib/validate.js`.
- Every feature works in both `lib/supabaseDb.js` and `lib/mockDb.js`; browser tests run against the mock.
- Read the matching guide in `node_modules/next/dist/docs/` before writing Next.js code.
- Commit after each task. Ask before pushing. Stop after each phase.

## Review focus

Problems the feature list doesn't mention but real use will hit. Each has a test in the task named.

1. **Database asleep or unreachable:** the user sees a plain message quickly, not a long hang (Task 0.2).
2. **Two reviewers submit the last slot at once:** exactly one succeeds, and the other is told the panel is complete (Task 3.1).
3. **A page leaks what it hides:** names and other reviews must be absent from the page source, not just invisible (Task 3.3).
4. **The candidate's connection drops while sending:** retrying gives the same working feedback link (Task 5.1).
5. **The candidate signs the answer with their name:** we can't reliably remove it, so the form asks them not to, and the README says so (Task 3.3).

---

## Phase 0: Get it running and protect it

### Task 0.1: Restore the database *(needs you)*

Checked on 25 December 2026: the Supabase address no longer resolves and live challenge pages fail. The likely cause is that Supabase pauses free projects after about 7 days of low activity.

- [ ] In the Supabase dashboard, open the project and click **Resume project**. Data is kept, and a project can be restored for up to 1 year.
- [ ] Verify: `https://proof-not-paper.netlify.app/c/00000000-0000-4000-8000-000000000000` shows "This challenge link doesn't work".

### Task 0.2: Fail quickly when the database is unreachable

**Files:** modify `lib/supabaseDb.js`, `app/error.js`

- [x] Set `db: { timeout: 5000, retry: false }` on the Supabase client.
- [x] `app/error.js` says: "This page couldn't load. Our database may be unavailable. Try again in a moment." "Try again" uses `retry`, not `reset`, so it refetches.
- [x] Verify: with `SUPABASE_URL=https://unreachable.invalid`, `/c/<uuid>` shows that message within 10 seconds.

### Task 0.3: Tests on every push

**Files:** create `playwright.config.js`, `tests/e2e/journey.spec.js`, `tests/unit/`, `tests/db/migrations.test.mjs`, `.github/workflows/ci.yml`; modify `package.json`; replace `scripts/selfcheck.mjs`

- [x] Move the selfcheck assertions into `tests/unit/`. Scripts: `test` = `node --test tests/unit tests/db`, `test:e2e` = `playwright test`. Remove `selfcheck` and its README mention.
- [x] `migrations.test.mjs` creates the `anon`, `authenticated` and `service_role` roles in PGlite, applies every migration in order, and asserts: `anon` can't read any table; `service_role` can insert and read a challenge; updating a published challenge fails.
- [x] `journey.spec.js` runs in demo mode with the Supabase variables blank: publish, submit, review, reload, review still there. It also checks a wrong key is refused, and runs axe on each page expecting 0 violations.
- [x] CI runs lint, `test`, build and `test:e2e` on every push and pull request. No secrets needed.
- [x] Verify: break the key check and the outage handling on purpose, see the tests fail, then restore them (done locally).
- [ ] Verify: the first GitHub Actions run passes.

---

## Phase 1: A demo anyone can explore

Today a visitor must create, answer and review a challenge to see anything. This gives them the interesting part in one click.

### Task 1.1: `/demo`

**Files:** create `lib/demoData.js`, `app/demo/page.js`, `app/demo/s/[submissionId]/page.js`, `components/DemoReview.js`, `tests/e2e/demo.spec.js`; modify `components/ReviewForm.js`, `app/page.js`

**Produces:** `DEMO_CHALLENGE` and `DEMO_SUBMISSIONS` (fixed synthetic data); `ReviewForm` gains the prop `onSave(input) -> Promise<{ok, reviewed_at} | {errors} | {formError}>`, defaulting to the `saveReview` action.

- [ ] Test: from the home page, "Explore the demo" opens a list of 3 answers. Rating one shows "Saved in this demo only". Reloading clears it.
- [ ] Test: the demo works with `SUPABASE_URL=https://unreachable.invalid`.
- [ ] Demo pages read only `lib/demoData.js`, never `lib/db.js`, so visitors can't fill or break the database.
- [ ] Add a "You can still explore the demo" link to `app/error.js`.
- [ ] Home page: "Explore the demo" is the main button and "Create a challenge" the second. Remove the demo-mode-only links.
- [ ] Every demo page carries a visible "Sample data" note.

---

## Phase 2: Accounts

### Task 2.1: Sign in with GitHub

**Setup (needs you):** create a GitHub OAuth app with callback `https://<ref>.supabase.co/auth/v1/callback`; enable GitHub in Supabase Auth; allow `https://proof-not-paper.netlify.app/auth/callback` and `http://localhost:3000/auth/callback`; add `SUPABASE_PUBLISHABLE_KEY` to Netlify and `.env.local`.

**Files:** create `lib/auth.js`, `lib/safeNext.js`, `proxy.js`, `app/login/page.js`, `app/auth/callback/route.js`; modify `app/layout.js`, `.env.example`, `README.md`; test `tests/unit/safeNext.test.mjs`, `tests/e2e/auth.spec.js`

**Produces:**
- `getUser() -> Promise<{id, name} | null>`, using `auth.getClaims()`, never `getSession()`
- `requireUser(next) -> Promise<{id, name}>`, which redirects to `/login?next=…`
- Actions `signIn(next)` and `signOut()`
- `safeNext(value) -> string`

- [ ] Test `safeNext`: `/dashboard` passes; `https://evil.com`, `//evil.com`, `/\evil.com` and `undefined` all return `/dashboard`.
- [ ] Sign-in runs on the server: the action calls `signInWithOAuth` and redirects; the callback route exchanges the code.
- [ ] `proxy.js` (Next 16's name for middleware) refreshes the session and copies the cache headers from `setAll`, so a CDN can't serve one user's session to another. It covers only `/dashboard`, `/create`, `/published`, `/e` and `/join`.
- [ ] Demo mode has "Sign in as Amna", "Bilal" and "Sara". Test that this action refuses when `IS_MOCK` is false.
- [ ] Candidates never sign in. Test that `/c/<id>` works signed out.

### Task 2.2: Ownership, dashboard and invitations

**Files:** create `supabase/migrations/0003_members.sql`, `app/dashboard/page.js`, `app/join/[token]/page.js`, `components/MembersPanel.js`; rename `lib/employerKey.js` to `lib/token.js`; modify `lib/access.js`, `app/actions.js`, `app/published/…`, `app/e/…`, both database files; test `tests/e2e/members.spec.js`

**Schema:**
- `challenge_members`: `challenge_id`, `user_id`, `role` (`owner` or `reviewer`), `display_name` (1–80), `joined_at`, `removed_at`; primary key `(challenge_id, user_id)`; one owner per challenge (partial unique index)
- `challenge_invites`: `id`, `challenge_id`, `token_hash` (unique), `expires_at`, `revoked_at`
- `challenges.employer_key_hash` becomes nullable
- `create_challenge_with_owner(...)` inserts both rows in one transaction, executable only by `service_role`

**Produces:** `getMembership(challengeId, userId) -> Promise<{challenge, role, displayName} | null>`, which replaces `getChallengeForEmployer`.

- [ ] Test: an owner sees their challenge on `/dashboard`; another signed-in user gets the same "not found" page as for a challenge that doesn't exist.
- [ ] Test: a reviewer can't invite, remove people or release feedback, even by calling the action directly.
- [ ] Test: invitations stop working after 7 days or when revoked. Opening one shows a confirm page with a display-name field; only pressing **Join** adds the person.
- [ ] Removing someone ends their access at once. Reviews they already submitted still count.
- [ ] Before retiring old links, list the existing challenges for the user and get a yes. Then remove the `?key=` routes, the publish cookie and their tests. Delete no data.
- [ ] Update `PRODUCT_CONTRACT.md` section 5 and the README's access model.

---

## Phase 3: Blind, independent review

### Task 3.1: The rules, enforced in the database

**Files:** create `supabase/migrations/0004_panels.sql`; test `tests/db/panels.test.mjs`

**Schema:** `challenges.reviewers_required` (1–3, default 1 so old rows stay valid); `reviews` gains `reviewer_id`, `status` (`draft` or `submitted`) and `submitted_at`; its unique rule changes from `submission_id` to `(submission_id, reviewer_id)`. Replace `create_challenge_with_owner` with a version that also takes `reviewers_required`.

- [ ] Test: with 2 required, a third submitted review is rejected with code `PP001`.
- [ ] Test: changing a submitted review is rejected with code `PP002`; changing a draft works.
- [ ] The trigger takes `pg_advisory_xact_lock(hashtextextended(submission_id::text, 0))` before counting. Without it, two simultaneous submits could both see a free slot. Don't use `select … for update`: it needs an update grant the app deliberately lacks.
- [ ] PGlite has a single connection, so it can't prove the race. Test that on the real database with two parallel requests, and record the result.

### Task 3.2: What each person may see

**Files:** create `lib/panel.js`; test `tests/unit/panel.test.mjs`

**Produces:** `panelView({submission, number, reviews, viewerId, required}) -> {complete, submittedCount, required, candidateName, ownReview, reviews}`

- [ ] Test, panel incomplete: `candidateName` is `"Candidate 3"`, `reviews` is `[]`, `ownReview` is the viewer's own.
- [ ] Test, panel complete: the real name (or "Unnamed candidate") and all submitted reviews. Drafts never appear.
- [ ] Test: someone else's draft never changes `submittedCount`.
- [ ] `number` is the position by `submitted_at`, then `id`, so it never changes.

### Task 3.3: Reviewer screens

**Files:** modify `app/e/…`, `components/ReviewForm.js`, `components/ChallengeForm.js`, `components/CandidateFlow.js`, `lib/validate.js`; test `tests/e2e/blind.spec.js`

- [ ] Pages pass only the output of `panelView` to client components.
- [ ] Test: with 1 of 2 reviews in, the raw HTML of the list and answer pages contains neither the candidate's name nor the other reviewer's comment. After the second, both appear.
- [ ] ReviewForm has "Save draft" and "Submit review". Submit lists unrated criteria as errors, then asks for confirmation: "You can't change your review after submitting."
- [ ] A reviewer who loses the last slot sees "This panel is already complete. Your draft was not counted."
- [ ] The candidate form says: "Reviewers won't see your name until they have finished. Please don't write it in your answer."

---

## Phase 4: Disagreement and decisions

This is the screen to put in the portfolio.

### Task 4.1: Agreement logic

**Files:** create `lib/agreement.js`; test `tests/unit/agreement.test.mjs`

**Produces:** `criterionAgreement(results) -> "agree" | "close" | "split"`; `criterionClarity(panels) -> [{criterionId, differed, total}]`

- [ ] Test: `[meets, meets]` agree; `[meets, partial]` close; `[partial, needs_evidence]` close; `[meets, needs_evidence]` split; `[meets, partial, needs_evidence]` split; `[meets]` agree.
- [ ] `criterionClarity` counts complete panels only, and leaves out challenges with one reviewer.

### Task 4.2: Comparison view and final decision

**Files:** create `supabase/migrations/0005_decisions.sql`, `components/PanelComparison.js`, `components/DecisionForm.js`; modify the answer page, `lib/demoData.js` and `/demo`; test `tests/e2e/decisions.spec.js`

**Schema:** `criterion_decisions`: `submission_id`, `criterion_id`, `result`, `reason` (up to 1000), `decided_by`, `decided_at`; primary key `(submission_id, criterion_id)`.

- [ ] Test: criteria where reviewers differed come first, each showing every reviewer's result and comment side by side, stacked on phones.
- [ ] Test: the owner can't save a decision on a `close` or `split` criterion without a reason. Agreed criteria need no decision.
- [ ] Test: decisions are refused until the panel is complete, and refused from non-owners.
- [ ] The dashboard shows "Reviewers differed on this criterion in 3 of 5 answers. Its wording may be unclear." It needs at least 3 complete panels and makes no statistical claim.
- [ ] Extend `/demo` with a finished panel containing one split, and make it the first thing visitors see.

---

## Phase 5: Feedback for candidates

### Task 5.1: Private candidate link

**Files:** create `supabase/migrations/0006_feedback.sql`, `app/f/[submissionId]/page.js`, `components/ReleaseFeedback.js`; modify `components/CandidateFlow.js`, `app/actions.js`; test `tests/e2e/feedback.spec.js`

**Schema:** `submissions.feedback_token_hash`; `feedback_releases`: `submission_id` (primary key), `notes` (per criterion), `message` (up to 2000), `released_by`, `released_at`.

- [ ] The candidate's browser creates the token once per attempt (`crypto.getRandomValues`, 32 bytes, base64url) next to the existing submission id. The server accepts only `/^[A-Za-z0-9_-]{43}$/` and stores only the hash.
- [ ] Test: sending the same submission twice returns success and the link still works. The same id with a different token is rejected.
- [ ] After sending, the candidate sees the link with a copy button and "Save this link. We can't send it again."
- [ ] Test: before release, the link says "Your answer is still being reviewed."
- [ ] Test: after release, it shows each criterion, the final result and the owner's note. Page source contains no reviewer names, reviewer comments or internal reasons.
- [ ] The owner previews exactly what the candidate will see before releasing. Releasing is final.
- [ ] A wrong token shows the same message as an answer that doesn't exist.

---

## Phase 6: Make it portfolio-ready

### Task 6.1: Case study and polish

**Files:** rewrite `README.md`; create `docs/images/`; update `docs/ACCESSIBILITY_CHECKLIST.md`, `docs/PRODUCT_CONTRACT.md`; create `.github/workflows/live-check.yml`

- [ ] README order: pitch, live demo link, screenshot of the disagreement view, the problem, three decisions with their trade-offs, architecture diagram, how fairness is enforced, tests, honest limitations, setup. Remove "Status: in development".
- [ ] The three decisions: why results aren't averaged, why blindness is enforced on the server, why the last slot needs a database lock.
- [ ] Credit it as starting at SOFTCOM '27, and say AI tools were used in the build.
- [ ] Repeat the Phase 4 accessibility audit on the new screens. Do one real screen-reader pass (NVDA) *(needs you)*.
- [ ] A weekly GitHub Action opens the live site and an unknown challenge link, and fails if the database is down. This warns you; it doesn't guarantee Supabase won't pause the project. Only a paid plan does.
- [ ] Run the whole journey on the live site with 3 separate accounts.

---

## Phase 7 (optional): Check the task, not the candidate

An AI check on the *employer's* draft that points out vague criteria, jargon and requirements the task doesn't need. It suggests; the employer decides. It never sees candidate answers.

Plan this separately once Phase 6 is live. It needs a paid API key, a spending limit, and a small set of example tasks to measure whether the suggestions are any good.

---

## Where you can stop

| Stop after | What you have |
|---|---|
| Phase 1 | A working, tested project that visitors can explore |
| Phase 4 | **The minimum I'd call a strong portfolio piece** |
| Phase 6 | The complete case study |
