# PROOF, NOT PAPER — Claude Build Prompts (Revised)
## SOFTCOM ’27 | Inclusion and Accessibility | 13-hour MVP

**How to use this file:** Copy and paste the prompts into Claude one phase at a time, in order. Do not send all phases in one message. Let Claude finish each phase, check the summary and test results, and only then send the next prompt.

**Project goal:** Build one complete, accessible, deployed workflow: employer creates a challenge from a template or custom task → candidate completes and submits it → employer manually reviews it using a structured rubric → review persists after refresh.

**Suggested stack:** Next.js, plain JavaScript (not TypeScript), Tailwind CSS, Supabase for persistence, GitHub for source control, Netlify for deployment (Vercel as fallback if Netlify blocks progress). Use current compatible versions and verify current framework/deployment documentation rather than guessing.

### What changed in this revision
- **Access model decided up front** (no longer left to Phase 2/3): all database access through Next.js server routes, Supabase service key server-side only, Row Level Security on with no public read policies, and two links per challenge — a candidate link (submit only) and a secret employer link (view and review).
- **Employer submissions page** added: a per-challenge page listing only that challenge's submissions.
- **Optional candidate name/reference field** added to submissions so the employer can tell them apart.
- **Challenges lock once published**, so the rubric cannot change underneath existing reviews.
- **One review per submission**, enforced with a unique constraint.
- **Early deployment:** an empty shell is deployed to Netlify in Phase 1 (hours 1–2), not at the end.
- **Old Phases 0 and 1 merged** into a single planning phase to save time.

---

## Before you start

1. **Give Claude access to the repository.** Either run these prompts in Claude Code inside the project directory, or, if using the Claude desktop app, click **Add folder** and connect the project folder. Claude cannot edit or test files it cannot reach.
2. **Create the external accounts yourself before Phase 2:**
   - A Supabase project (note the project URL, anon key, and service-role key).
   - A Netlify account connected to your GitHub repository.
3. **Never paste secrets into prompts.** Put them in `.env.local` locally and in Netlify's environment variable settings.
4. Keep this file in the repository, for example at `docs/CLAUDE_BUILD_PROMPTS.md`.
5. Make a separate Git commit after each stable phase.
6. Use only tools/skills that are actually available. Context7 (docs lookup), a frontend-design skill, and Playwright browser testing may be available; Serena, Superpowers, and gstack may not be. Do not spend sprint time installing plugins.

---

## Decided access model (referenced by every phase)

```text
- The browser never talks to Supabase directly for challenge, submission, or review data.
- All reads/writes go through Next.js server routes / server actions.
- The Supabase service-role key is used only on the server and is never exposed to client code.
- Row Level Security is enabled on all tables with NO anonymous read/write policies.
- Publishing a challenge produces two links:
  1. Candidate link: /c/[challengeId] — can view the challenge and submit a response. Cannot list or read any submissions or reviews.
  2. Employer link: /e/[challengeId]?key=[employerKey] — can view the challenge, list that challenge's submissions, and create/update reviews.
- The employer key is a long random value generated server-side. Only its hash is stored in the database. The server verifies the key on every employer request.
- The employer link is shown once after publishing with a clear "Save this link — it is your access to submissions" message and a copy button.
- There is no public directory of challenges or submissions.
- This is a demo-level access model. The README must state plainly that real employer accounts/login are future work.
```

---

# PHASE 0 — Inspect, plan, and define the product contract and design system

**Copy this prompt into Claude:**

```text
We are building PROOF, NOT PAPER for the SOFTCOM ’27 Inclusion and Accessibility hackathon. Read the project specification and docs/CLAUDE_BUILD_PROMPTS.md in this repository first. If the specification is not present, ask me to add it rather than inventing a different product.

Part A — Inspect (no large changes):
1. Inspect the repository, current branch, package.json, existing app structure, environment configuration, and Git status.
2. Tell me whether you have actual file-editing and terminal access. Do not claim you changed files unless you did.
3. Check which relevant tools/skills are actually available (Context7 or other docs lookup, frontend-design/UI skill, Playwright/browser testing, GitHub). Do not pretend any tool is available if it is not. Do not install extra plugins or dependencies without asking.
4. Use current official documentation to confirm the Next.js + Netlify deployment path and any Supabase setup requirements.

Part B — Product contract and design system. Use the frontend-design/UI skill if available; otherwise make the design decisions yourself. Create:
- docs/PRODUCT_CONTRACT.md
- docs/ACCESSIBILITY_CHECKLIST.md
- docs/IMPLEMENTATION_PLAN.md

Product contract:
1. Employer chooses one of three templates or creates a custom challenge.
2. A challenge has a title, industry/role, scenario/instructions, expected output, and 3–4 evaluation criteria.
3. Employer previews and publishes. Once published, the challenge is locked (no editing) so the rubric cannot change under existing reviews. To change it, the employer creates a new challenge (a "duplicate" button is acceptable if cheap).
4. Publishing shows two links: a candidate link and a secret employer link, following the "Decided access model" section of docs/CLAUDE_BUILD_PROMPTS.md.
5. Candidate opens the candidate link, reads instructions and visible criteria, optionally enters a name or reference, writes a response, reviews it, and submits.
6. Employer opens the employer link and sees a list of submissions for that challenge only.
7. Employer opens a submission and manually evaluates each criterion.
8. Each submission has at most one review; saving again updates it. The review persists after refresh.
9. The same challenge structure supports every industry. No separate engines per industry.

Templates:
- Digital marketing: write a product caption for a small bakery.
- Customer service: draft a respectful response to a customer whose order arrived late.
- Administration: organize a short list of appointments/tasks into a clear schedule.

Rubric result options:
- Meets the criterion
- Partially meets the criterion
- Needs further evidence
Each criterion can have a short evidence-based comment. No candidate ranking or automatic overall score.

Data model plan:
Challenge: id, title, industry, instructions, expected_output, rubric_criteria (json), employer_key_hash, status (draft/published), published_at, created_at
Submission: id, challenge_id, candidate_label (optional, short text), response, submitted_at
Review: id, submission_id (UNIQUE), criterion_results (json), feedback, reviewed_at

Route plan (adapt naming if needed):
- / landing
- /create (choose template or custom)
- /create/[template] or /create/custom (edit form + preview + publish)
- /published/[challengeId] (shows both links once)
- /c/[challengeId] candidate challenge → review → confirmation
- /e/[challengeId]?key=... employer submissions list
- /e/[challengeId]/s/[submissionId]?key=... employer review page

Design goals:
- Distinctive, professional, warm, calm, trustworthy; avoid generic AI-dashboard styling.
- Mobile responsive, lightweight, readable, uncluttered.
- Semantic HTML, associated labels, visible focus, keyboard-operable controls, meaningful headings, useful validation messages, adequate contrast, scalable text, large controls.
- Plain-language instructions, no countdown timer.
- Audio is never the only channel for essential information.
- Never ask users to disclose disability or diagnosis.
- Do not promise full accessibility or standards compliance without testing.
- Set the page language attribute correctly so local-language content can be supported later.

Define a restrained visual system: named colors, type scale, spacing, radii, buttons, form controls, and feedback states.

Constraints:
- Plain JavaScript only; no TypeScript.
- Next.js, Tailwind CSS, Supabase.
- No automated hiring decisions, AI scoring, ranking, process replay, keystroke logging, mandatory video/audio, or diagnosis collection.
- Accessibility is core, not polish.
- Favor a working end-to-end product over feature count.

Do not build pages yet. Report: repo state, tool availability, deployment findings, files created, journeys, route plan, data model, accessibility checks, and risks. Then wait for my next prompt.
```

**Checkpoint:** Review the contract and route plan. Correct any scope creep before implementation.

---

# PHASE 1 — Application shell, static UI, and early deployment

**Copy this prompt into Claude:**

```text
Proceed with Phase 1. Read docs/PRODUCT_CONTRACT.md, docs/ACCESSIBILITY_CHECKLIST.md, and docs/IMPLEMENTATION_PLAN.md before coding.

Part A — Deploy a shell FIRST (de-risk deployment early):
1. Initialize the Next.js app (plain JavaScript, Tailwind) if not already present.
2. Make a minimal landing page and confirm `npm run build` succeeds.
3. Add only the Netlify configuration current documentation requires.
4. Help me deploy it to Netlify from GitHub. If I must connect the repo or click anything in Netlify, give me exact beginner-friendly steps and wait.
5. Confirm the deployed URL loads, including one dynamic route (e.g. /c/test). If Netlify fails in a way that would cost more than ~30 minutes, tell me and propose Vercel as a fallback.

Part B — Build the primary UI from the route plan:
- Landing page explaining the product in clear language.
- Create page with "Choose a template" and "Create a custom challenge".
- Template selection with the three templates.
- Challenge form: title, role/industry, instructions, expected output, 3–4 criteria; preview; publish.
- Published page showing the candidate link and the employer link, each with a copy button and a clear "save your employer link" message.
- Candidate challenge page with instructions, visible criteria, optional name/reference field, response field.
- Candidate review-before-submit state and confirmation state.
- Employer submissions list (for one challenge).
- Employer review page with submitted work and structured rubric.

Build reusable components: layout, buttons, inputs, labels, alerts, criteria rows, step headings. Use realistic synthetic sample data. No fake buttons that appear to work but do nothing.

Design requirements:
- Use the agreed design system and the UI skill if available.
- No excessive animation, clutter, fake analytics, or decorative dashboards.
- Mobile layout is first-class.
- Semantic elements, labels, focus styles, visible errors, logical focus order, keyboard operation.
- No AI features, rankings, CV parsing, video, or tracking.

A small in-memory/mock data layer is acceptable in this phase, isolated in one module so it can be replaced in Phase 2. Do not present mock persistence as real.

Run the project and inspect all screens with Playwright/browser testing if available; otherwise state clearly what could not be browser-tested. Fix build errors and obvious responsive/accessibility issues. Push and confirm the deployed site still builds.

Report: what is implemented, deployed URL, files changed, commands/tests run with actual results, known gaps. Do not proceed to Phase 2 until I send the next prompt.
```

**Checkpoint:** The shell is live on Netlify and the UI looks coherent on desktop and mobile.

---

# PHASE 2 — Supabase persistence and the decided access model

**Copy this prompt into Claude:**

```text
Proceed with Phase 2. Read the product contract, the "Decided access model" section of docs/CLAUDE_BUILD_PROMPTS.md, and the current implementation before editing.

Goal: replace mock data with real persistence for challenges, submissions, and reviews in Supabase, implementing the decided access model exactly.

First:
1. Use current official documentation (Context7 if available) for Supabase JavaScript setup with Next.js server code, environment variables, and Netlify.
2. Inspect current dependencies and environment files.
3. Summarize the schema and how each route enforces access before applying changes.
4. Never ask me to paste a secret into chat. Use placeholders in docs and env variable names in code.

Schema (add as SQL migration files in the repo so setup is reproducible):
challenges: id (uuid), title, industry, instructions, expected_output, rubric_criteria (jsonb), employer_key_hash, status (draft/published), published_at, created_at
submissions: id (uuid), challenge_id (fk), candidate_label (optional, length-limited), response, submitted_at
reviews: id (uuid), submission_id (fk, UNIQUE), criterion_results (jsonb), feedback, reviewed_at
Add sensible length limits and NOT NULL constraints. Index submissions.challenge_id.

Access model implementation:
- Enable Row Level Security on all three tables with NO anon policies.
- All data access happens in server routes/server actions using the service-role key, which must never be imported into client components.
- On publish: generate a long random employer key server-side, store only its hash, return the plain key once for the employer link.
- Candidate routes: may read a published challenge by id and insert a submission for that challenge only. Reject submissions to unpublished or missing challenges.
- Employer routes: verify the key against the stored hash on every request (constant-time comparison). Only then list that challenge's submissions, read a submission, and upsert its review.
- A review must belong to a submission of the challenge whose key was verified.
- Published challenges cannot be edited.
- Reviews use upsert on submission_id so saving twice updates rather than duplicates.

Other requirements:
- No public listing of challenges or submissions.
- Collect no diagnosis, identity documents, or unnecessary personal data.
- Never commit `.env.local` or real credentials. Add `.env.example` with placeholders only.
- If Supabase credentials are not configured yet, finish schema, code, and setup instructions, tell me exactly what to configure (including where to run the SQL), and do not claim live persistence works until tested against the real database.

Connect the UI:
- Create and publish challenges (template and custom).
- Show candidate and employer links after publishing.
- Load a challenge from the candidate link.
- Submit a candidate response.
- Employer link lists that challenge's submissions.
- Load a submission and save/reload its review.

Handle loading, empty, success, and error states. Prevent double submission from repeated clicks. Refreshing must not erase saved records.

Run available lint/build checks and test the persistence flow if credentials are configured. Report which tests used the real database versus mocks. Commit. Stop after this phase.
```

**Checkpoint:** You can create and reload a challenge, submit work, list submissions with the employer link, and save/reload a review — or you know exactly what external setup is still required.

---

# PHASE 3 — Complete the end-to-end workflow

**Copy this prompt into Claude:**

```text
Proceed with Phase 3. This is the core product acceptance phase.

Test and finish this exact journey:
1. Employer selects the Customer Service template.
2. Employer edits the challenge and its rubric, previews, and publishes it.
3. Employer receives the candidate link and the employer link.
4. Candidate opens the candidate link in a separate browser session or private window.
5. Candidate reads the instructions and visible criteria, optionally enters a name/reference, writes a response, reviews it, and submits.
6. Candidate receives a clear confirmation.
7. Employer opens the employer link and sees the submission in that challenge's list.
8. Employer opens the submission and evaluates each criterion using:
   - Meets the criterion
   - Partially meets the criterion
   - Needs further evidence
9. Employer adds optional evidence-based comments and saves the review.
10. Refreshing preserves the challenge, submission, and review. Saving again updates the same review (no duplicate).

Negative checks:
- Candidate link cannot see the submissions list or any review.
- Employer URL with a wrong or missing key is refused with a clear, non-technical message.
- A published challenge cannot be edited.

Then test the custom challenge route with a second role (digital marketing or administration) using the same structure.

Important:
- Fix broken navigation, invalid forms, stale data, missing states, runtime errors, and broken links.
- No automatic overall score, ranking, or hiring recommendation.
- No unrequested features.
- No screenshots or static mockups instead of a working workflow.

Use Playwright/browser automation if available; otherwise give a precise manual test checklist. Verify in a separate session so nothing relies on hidden in-memory state.

Report a PASS / FAIL / NOT TESTED checklist for every step above. Fix failures before reporting completion. Commit. Stop after this phase.
```

**Checkpoint:** The app works from challenge creation through saved human review. This is the most important phase.

---

# PHASE 4 — Accessibility and usability audit

**Copy this prompt into Claude:**

```text
Proceed with Phase 4: audit the working app against docs/ACCESSIBILITY_CHECKLIST.md.

Use any available accessibility, frontend-review, or browser-testing tools. Do not claim to have run a tool that is unavailable.

Test and fix:
1. Keyboard-only navigation through landing, challenge creation, publishing (including copy buttons), candidate submission, employer submissions list, and employer review.
2. Visible focus indicators and logical focus order.
3. Semantic headings, landmarks, buttons, and links.
4. Every input has a programmatic label; errors are associated with the relevant field.
5. Color contrast and readability; rubric results are not conveyed by color alone.
6. Browser zoom/scalable text and responsive layout on a narrow screen.
7. Helpful validation, loading, success, and error messages (including the "invalid employer link" message).
8. Candidate can review their work before submitting.
9. No countdown timer or mandatory microphone, video, audio, or diagnosis disclosure.
10. Essential instructions and results are available as text.
11. Screen-reader semantics and accessible names are present; copy-button success is announced (e.g. a polite live region).
12. The employer rubric is understandable and keyboard-usable.

Automated scans are not proof of accessibility. If a screen reader cannot be tested here, mark it NOT TESTED and give a practical manual test recommendation.

Fix critical and high-impact issues without expanding scope or redesigning unnecessarily.

Report findings by severity, changes made, tests actually run, and remaining limitations. Commit. Stop after this phase.
```

**Checkpoint:** Review anything marked FAIL or NOT TESTED. Do not claim universal accessibility.

---

# PHASE 5 — Security, privacy, and reliability review

**Copy this prompt into Claude:**

```text
Proceed with Phase 5: a focused pre-demo security and reliability review against the "Decided access model".

Use an installed security-review or code-review skill if available. Inspect the actual code, RLS settings, server/client boundaries, environment files, and deployment settings. Do not make unsupported security claims.

Check:
- No API keys, service-role keys, passwords, or secrets are committed.
- `.gitignore` excludes local env files and build artifacts.
- The service-role key is imported only in server code and does not appear in client bundles.
- RLS is enabled on all tables with no anon policies; the anon key alone cannot read any table.
- Only the employer key hash is stored; verification uses constant-time comparison.
- Candidate routes cannot list submissions, read other submissions, read reviews, or submit to unpublished challenges.
- Employer routes reject missing/wrong keys and cannot access another challenge's submissions with a valid key for a different challenge.
- Published challenges cannot be modified.
- Input is length-limited, validated, and rendered safely (no dangerouslySetInnerHTML with user content).
- Error messages do not reveal secrets or database internals.
- Invalid IDs, missing records, and malformed input are handled safely.
- Double clicks/refreshes do not create duplicate submissions or reviews.
- No unnecessary personal data is collected; demo data is synthetic.

Do not add a complex auth platform or custom cryptography. If there is a material limitation, explain it plainly and make the smallest appropriate fix. Make sure the README states that the employer link is demo-level access and real employer accounts are future work.

Run the available build, lint, and browser tests. Report concrete results and remaining risks. Commit. Stop after this phase.
```

**Checkpoint:** No exposed secrets, and no path for a candidate (or a wrong employer link) to reach another submission.

---

# PHASE 6 — Production deployment verification

**Copy this prompt into Claude:**

```text
Proceed with Phase 6: verify the production deployment. The shell was already deployed in Phase 1; now confirm the full app works live.

1. Inspect package scripts, Next.js version, Netlify configuration, and current Netlify settings. Preserve working configuration; avoid redundant plugins.
2. Confirm with current official documentation that the configuration is correct.
3. List the exact environment variables required, document them in README.md and `.env.example` with placeholders, and confirm with me that they are set in Netlify's environment settings (server-only variables must not use a public prefix).
4. Trigger a fresh deploy and confirm it succeeds. Do not claim success without a real deployment URL that you have tested.

Test the deployed app, not localhost:
1. Landing page loads.
2. Challenge creation and publishing; both links are shown.
3. Candidate link opens in a separate session and submission persists.
4. Employer link lists the submission; review saves and reloads after refresh.
5. Wrong employer key is refused.
6. Mobile layout and key keyboard interactions.
7. No secret values appear in client bundles or public logs.

If deployment fails, diagnose the actual error, fix it, and retry only when safe. Report the verified URL, environment variables I must configure, test results, and limitations. Stop after this phase.
```

**Checkpoint:** The live deployed workflow works end to end, not merely the homepage.

---

# PHASE 7 — Final QA, documentation, and hackathon handoff

**Copy this prompt into Claude:**

```text
Proceed with Phase 7: final quality assurance and handoff. The aim is a trustworthy, demonstrable project — not more features.

Compare the original specification with the actual implementation. Use Playwright/browser testing or other available tools. Never claim a test passed unless it was actually run.

A. Acceptance audit
- Template selection
- Custom challenge creation
- Publishing, locked challenge, candidate link and employer link
- Accessible candidate instructions, optional name/reference, response form
- Review-before-submit and confirmation
- Employer submissions list for one challenge
- Employer manual rubric evaluation, one review per submission
- Saved review persists after refresh
- At least two industries use the same challenge structure
- Deployed URL works

B. Scope audit — confirm none of these exist:
- AI hiring decisions or candidate rankings
- Automated overall scoring
- Mandatory video/audio
- Diagnosis collection
- Process Replay or keystroke surveillance
- Unrequested complex features that endanger the core workflow

C. Repository and documentation
- README.md: purpose, features, stack, setup, environment variables, database setup (how to run the SQL migrations), local run, deployment, access model and its demo-level limitation, known limitations.
- Reproducible schema/migration files.
- `.env.example` with placeholders only.
- `.gitignore` excluding secrets and generated files.
- docs/PRODUCT_CONTRACT.md, docs/ACCESSIBILITY_CHECKLIST.md, docs/IMPLEMENTATION_PLAN.md
- A simple manual QA checklist.
- docs/CLAUDE_BUILD_PROMPTS.md.

D. Demo preparation — write docs/DEMO_SCRIPT.md for a 5–10 minute presentation:
- Problem and intended user.
- The access barrier addressed.
- Why the solution is useful.
- Live end-to-end demo steps (including opening the candidate link in a private window and the employer link in a normal window).
- Accessibility features actually implemented.
- Beginner-friendly architecture overview, including the two-link access model.
- Honest limitations and future vision (employer accounts, local languages, voice input).
- Impact without unsupported claims.

E. Git and release hygiene
Check git status, inspect the diff, confirm no secrets are staged, and commit if permitted. Do not push, publish, or overwrite anything destructive without permission.

F. Final report
1. Verified deployed URL.
2. GitHub repository URL if available.
3. PASS / FAIL / NOT TESTED acceptance checklist.
4. Commands/tests actually run and results.
5. Remaining manual setup tasks.
6. Known limitations and accessibility tests not performed.
7. The exact demo sequence to follow.
8. The most important things not to change before judging.

Do not add new features unless required to fix a critical failure. Stop after the report.
```

---

# Optional emergency prompt — If Claude starts overbuilding

```text
Pause feature development. Compare the current repository against the PROOF, NOT PAPER product contract and 13-hour MVP.

List:
1. Features required for the complete end-to-end workflow.
2. Features implemented but not required.
3. Missing blockers.
4. Bugs that prevent the acceptance test from passing.

Remove or defer unnecessary features only when safe and without destroying working core functionality. Prioritize: create challenge → publish (two links) → candidate submits → employer lists and evaluates with rubric → review persists after refresh.

Do not add AI scoring, rankings, mandatory media, surveillance, diagnosis collection, or out-of-scope features. Run the relevant tests after changes and report actual results. Do not claim completion until the end-to-end acceptance test passes.
```

---

# Optional emergency prompt — If a bug appears

```text
Debug this issue systematically rather than rewriting the application.

First reproduce the problem and inspect the relevant code, terminal output, browser console, network/database errors, and recent changes.

State the most likely cause and the evidence for it. Make the smallest targeted fix. Add or update a regression test where practical. Re-run the failing test and the relevant build/lint checks. Report files changed, actual test results, and any uncertainty. Do not claim the issue is fixed until verified.
```

---

# Optional emergency prompt — If Netlify deployment blocks progress

```text
Netlify deployment is blocking progress. Diagnose the actual build/runtime error from the Netlify logs first and attempt one targeted fix. If it still fails, prepare a Vercel deployment instead: explain the exact steps for me to connect the GitHub repo and set the same environment variables, update README.md, and re-run the deployed-app tests from Phase 6. Do not change application code just to suit the host unless required.
```

---

# Suggested timeline

| Time | Phase |
|---|---|
| Hour 1 | Phase 0 — inspect, plan, contract, design system |
| Hours 2–4 | Phase 1 — shell deployed early, then static UI |
| Hours 5–7 | Phase 2 — Supabase persistence and access model |
| Hours 8–9 | Phase 3 — end-to-end workflow |
| Hour 10 | Phase 4 — accessibility audit |
| Hour 11 | Phase 5 — security review |
| Hour 12 | Phase 6 — production deployment verification |
| Hour 13 | Phase 7 — final QA, docs, demo script |

**Priority rule:** If the schedule slips, reduce visual polish or optional templates before removing any part of the end-to-end workflow.

---

# Tool usage guide

| Tool/skill category | Best time to use it |
|---|---|
| Codebase understanding (Serena or equivalent, if available) | Phase 0 and when debugging. |
| Context7 / current documentation | Before choosing or changing framework, database, or deployment configuration (Phases 0, 1, 2, 6). |
| Frontend-design / UI skill | Phases 0–1 for design direction and accessible components. |
| GitHub integration | Repository inspection and permitted Git operations. |
| Playwright / browser testing | Phase 1 and especially Phases 3–7. |
| Security review skill (if available) | Phase 5. |

**Important:** A list of tools does not prove they are installed, connected, or authorized. Ask Claude to verify availability rather than assuming it.

## Final rule

**One phase at a time. Run the app. Verify the result. Commit a stable checkpoint. Then continue.**

The winning deliverable is a small, accessible product that works end to end — not the largest codebase Claude can generate.
