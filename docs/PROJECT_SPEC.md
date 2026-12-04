# PROOF, NOT PAPER — Project Specification

**Softcom '27 Hackathon · Track: Inclusion and Accessibility · Organized by ACM GIKI Chapter**
**Build window:** 13-hour MVP

> Show what you can do, not what you can put on paper.

This specification is the source of truth for the build. It is aligned with `docs/CLAUDE_BUILD_PROMPTS.md`. If the two ever disagree, the build prompts (and their "Decided access model") win, and this file should be updated.

---

## 1. One-Line Summary

An employer turns a real job task into a short, untimed work-sample challenge. A candidate completes it from a link with no account, no CV and no upload. The employer then reviews the actual work against a transparent, criterion-by-criterion rubric, with no automatic score or ranking.

---

## 2. The Four Questions (Brief §4)

| # | Question | Answer |
|---|----------|--------|
| 1 | **Who exactly is the user?** | Primary: self-taught, vocational or otherwise overlooked job seekers with no formal credentials. Example: Ayesha, 21, small town, Urdu-first, no degree, who writes captions and answers customers for a relative's shop on a basic Android phone. Secondary: small employers (a home bakery, a clinic front desk, a local office) who hire through WhatsApp and walk-ins and will never use an HR platform. |
| 2 | **What single barrier are we removing?** | Capable candidates have no accessible way to prove they can do practical work without CVs, certificates, timed tests or formal interviews. |
| 3 | **How will they interact with it?** | A phone or desktop browser. Large touch targets, keyboard operation, plain-language text, screen-reader-friendly structure. Candidates work at their own pace with no timer. |
| 4 | **What does success look like after 2 minutes, with no help?** | A candidate opens a link, understands the task and what will be looked at, and submits real work. An employer opens their own link and sees that work, ready to review. |

---

## 3. Problem Statement

Hiring filters reward people who are good at the selection process (CVs, certificates, timed tests, interviews) rather than people who are good at the work. A capable self-taught worker is excluded before anyone sees what they can do.

**The gap:** Can an applicant demonstrate a specific practical skill through an accessible, untimed work sample, rather than being judged mainly on how well they navigate a conventional selection process?

**Why existing alternatives miss:**

| Alternative | Why it fails our user |
|-------------|-----------------------|
| CV builders | Still paper-first and biased toward formal titles and degrees. |
| Online portfolios | Assume prior clients, accounts and technical setup. |
| Skill-assessment platforms | Often timed, English-first, and reduced to opaque scores. |
| Alternative credential platforms | Require sign-ups and hand employers a badge instead of the actual work. |

---

## 4. Core Workflow (the MVP)

One complete, accessible, deployed workflow:

**Employer creates a challenge → candidate completes and submits it → employer manually reviews it with a structured rubric → the review persists after refresh.**

### 4.1 Employer: create and publish
1. Employer chooses one of three templates or creates a custom challenge.
2. A challenge has: title, industry/role, scenario/instructions, expected output, and 3–4 evaluation criteria.
3. Employer edits, previews and publishes.
4. Once published, the challenge is **locked** (no editing), so the rubric cannot change under existing reviews. To change it, the employer creates a new challenge (a "duplicate" button is acceptable if cheap).
5. Publishing shows **two links** (see §6): a candidate link and a secret employer link, each with a copy button.

### 4.2 Candidate: complete and submit
1. Opens the candidate link. No account and no CV.
2. Reads the instructions, the expected output and the **visible evaluation criteria**, so they know what will be looked at.
3. Optionally enters a name or reference so the employer can tell submissions apart.
4. Writes a response at their own pace (no timer).
5. Reviews the response before submitting and can go back and edit.
6. Submits and sees a clear confirmation.

### 4.3 Employer: list and review
1. Opens the employer link and sees the submissions for **that challenge only**.
2. Opens a submission and evaluates each criterion as one of:
   - Meets the criterion
   - Partially meets the criterion
   - Needs further evidence
3. Optionally adds a short, evidence-based comment per criterion and overall feedback.
4. Saves. Each submission has **at most one review**; saving again updates it. The review persists after refresh.

---

## 5. Templates

The same challenge structure supports every industry. There are no separate engines per industry.

| Template | Task |
|----------|------|
| Digital marketing | Write a product caption for a small bakery. |
| Customer service | Draft a respectful response to a customer whose order arrived late. |
| Administration | Organize a short list of appointments/tasks into a clear schedule. |

Each template pre-fills title, industry/role, instructions, expected output and 3–4 criteria, all of which the employer can edit before publishing. A custom challenge uses the same form, starting empty.

---

## 6. Access Model (decided)

- The browser never talks to Supabase directly for challenge, submission or review data.
- All reads and writes go through Next.js server routes / server actions.
- The Supabase service-role key is used only on the server and is never exposed to client code.
- Row Level Security is enabled on all tables with **no** anonymous read/write policies.
- Publishing a challenge produces two links:
  1. **Candidate link** `/c/[challengeId]`: view the challenge and submit a response. It cannot list or read any submissions or reviews.
  2. **Employer link** `/e/[challengeId]?key=[employerKey]`: view the challenge, list its submissions, and create/update reviews.
- The employer key is a long random value generated server-side. Only its hash is stored. The server verifies it (constant-time comparison) on every employer request.
- The employer link is shown once after publishing with a clear "Save this link — it is your access to submissions" message and a copy button.
- No public directory of challenges or submissions.
- This is **demo-level access**. Real employer accounts/login are future work, and the README must say so.

---

## 7. Transparent Rubric (no total score)

- Each criterion is judged separately by a human, using the three result options in §4.3.
- Comments should point to evidence in the submitted work.
- **No** automatic overall score, candidate ranking, hiring recommendation or AI scoring.
- Criteria are visible to the candidate before they start.
- Criteria assess the work, not language polish: spelling or grammar should only be a criterion when the job genuinely requires it.
- The review screen frames the result honestly as one work sample, not a verdict on the person's overall competence.

---

## 8. Data Model

| Table | Fields |
|-------|--------|
| **challenges** | id (uuid), title, industry, instructions, expected_output, rubric_criteria (jsonb), employer_key_hash, status (draft/published), published_at, created_at |
| **submissions** | id (uuid), challenge_id (fk), candidate_label (optional, length-limited), response, submitted_at |
| **reviews** | id (uuid), submission_id (fk, **UNIQUE**), criterion_results (jsonb), feedback, reviewed_at |

- Sensible length limits and NOT NULL constraints.
- Index on `submissions.challenge_id`.
- Reviews are upserted on `submission_id`.
- Schema lives in SQL migration files in the repository so setup is reproducible.

---

## 9. Routes

| Route | Purpose |
|-------|---------|
| `/` | Landing page explaining the product in plain language |
| `/create` | Choose a template or a custom challenge |
| `/create/[template]`, `/create/custom` | Edit form, preview, publish |
| `/published/[challengeId]` | Shows both links once |
| `/c/[challengeId]` | Candidate: challenge → review → confirmation |
| `/e/[challengeId]?key=...` | Employer: submissions list for this challenge |
| `/e/[challengeId]/s/[submissionId]?key=...` | Employer: review one submission |

---

## 10. Accessibility and Design Principles

Accessibility is core, not polish.

- Semantic HTML, meaningful headings and landmarks.
- Every input has a programmatic label; errors are tied to their fields and written in plain language.
- Visible focus, logical focus order, everything operable by keyboard.
- Adequate contrast; rubric results never conveyed by color alone.
- Scalable text, large controls, first-class mobile layout.
- Plain-language instructions. No countdown timer.
- Audio is never the only channel for essential information. No mandatory microphone, video or audio.
- Never ask users to disclose disability or diagnosis.
- Copy-button success is announced to screen readers (polite live region).
- The page `lang` attribute is set correctly so local-language content (e.g. Urdu) can be added later.
- Visual style: distinctive, professional, warm, calm and trustworthy. Avoid generic AI-dashboard styling, excessive animation, fake analytics and clutter.
- We do not claim full accessibility or standards compliance without testing.

---

## 11. Data, Privacy and Security

| Requirement | Implementation |
|-------------|----------------|
| Collect only what the core function needs | Challenge content, the candidate's response, an optional name/reference, and the review. No CV, no ID documents, no diagnosis, no location. |
| Never hardcode keys | Environment variables only. `.env.local` git-ignored, `.env.example` with placeholders. |
| One user must never see another's data | Server-only data access, RLS with no anon policies, unguessable IDs, hashed employer key, no listings. |
| Employer isolation | A valid key for one challenge cannot read another challenge's submissions. |
| Safe rendering | Length-limited, validated input. User content never passed to `dangerouslySetInnerHTML`. |
| Safe errors | Error messages do not reveal secrets or database internals. |
| No surveillance | No keystroke logging, process replay, tracking or individual analytics. |
| Demo data | Synthetic only. |

---

## 12. Technical Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js (App Router), **plain JavaScript (no TypeScript)** |
| Styling | Tailwind CSS |
| Persistence | Supabase (Postgres), accessed only from server code |
| Source control | GitHub |
| Deployment | Netlify (Vercel as fallback if Netlify blocks progress) |
| Testing | Playwright/browser testing where available |

Use current compatible versions and verify framework/deployment documentation rather than guessing.

---

## 13. Non-Goals (out of scope for the MVP)

- AI hiring decisions, AI scoring, candidate ranking or an automatic overall score
- CV parsing or uploads
- Mandatory video, audio or microphone
- Process Replay, keystroke logging or any authorship surveillance
- Diagnosis or disability disclosure
- Employer accounts/login (the two-link model stands in for now)
- Editing a challenge after publishing
- Public directories, search or listings of challenges or submissions
- Any feature that endangers the core end-to-end workflow

---

## 14. Future Vision

- Real employer accounts and login
- Local-language content (Urdu first) and right-to-left layout
- Optional voice input / dictation and audio-narrated briefs, always with a text alternative
- Optional sign-language video responses
- More templates across industries (retail, clinic support, logistics, tutoring)
- Candidate-controlled sharing and deletion of their submission

---

## 15. Acceptance Criteria

The MVP is complete when, on the deployed URL:

1. An employer can create and publish a challenge from a template and from a custom form.
2. A published challenge is locked and produces a candidate link and an employer link.
3. A candidate, in a separate browser session, can read the instructions and criteria, optionally add a name/reference, write, review and submit a response, and see a confirmation.
4. The employer link lists that challenge's submissions only.
5. The employer can review each criterion with the three result options and comments, save, refresh, and see the review persist. Saving again updates the same review.
6. The candidate link cannot see submissions or reviews. A wrong or missing employer key is refused with a clear, non-technical message.
7. At least two industries use the same challenge structure.
8. Core flows work with keyboard only and on a narrow mobile screen.

**Priority rule:** If the schedule slips, cut visual polish or optional templates before cutting any part of the end-to-end workflow.

---

## 16. Hackathon Brief Alignment

| Brief asks for | How we meet it |
|----------------|----------------|
| A real user with a real barrier | Overlooked, credential-less job seekers; the barrier is proving ability |
| Radical simplicity | One task, one link, no account, no tutorial |
| Respect for dignity, privacy and pace | No timer, no ranking, no diagnosis questions, minimal data |
| Fits real conditions | Phone-first, lightweight pages, works on any browser |
| Accessibility built in, not bolted on | Semantic, keyboard-operable, labelled, plain-language from the first screen |
| Does not mislead | "One work sample, not a verdict" framing; no automatic score |
| Originality | All code written during the hackathon; third-party assets credited in the README |
