# PROOF, NOT PAPER — Product Contract

This is what the MVP promises. Anything not listed here is out of scope. Background and rationale are in `docs/PROJECT_SPEC.md`; the access rules are in the "Decided access model" section of `docs/CLAUDE_BUILD_PROMPTS.md`.

---

## 1. The one workflow

**Employer creates a challenge → candidate completes and submits it → employer manually reviews it with a structured rubric → the review persists after refresh.**

## 2. Promises

1. Employer chooses one of three templates or creates a custom challenge.
2. A challenge has a title, industry/role, scenario/instructions, expected output, and 3–4 evaluation criteria.
3. Employer previews and publishes. Once published, the challenge is **locked**: there is no edit route or action for a published challenge, so the rubric cannot change under existing reviews. To change it, the employer creates a new challenge. A "Duplicate as new challenge" button that pre-fills the form is in scope only if it is cheap.
4. Publishing shows two links: a candidate link and a secret employer link (§5).
5. Candidate opens the candidate link, reads the instructions and the visible criteria, optionally enters a name or reference, writes a response, reviews it, and submits.
6. Employer opens the employer link and sees the submissions for that challenge only.
7. Employer opens a submission and manually evaluates each criterion.
8. Each submission has at most one review; saving again updates it. The review persists after refresh.
9. The same challenge structure supports every industry. There are no separate engines per industry.

## 3. Templates

All three use the identical challenge shape. The employer can edit every field before publishing.

### Digital marketing: bakery product caption
- **Title:** Write a product caption for a small bakery
- **Industry/role:** Digital marketing, social media assistant
- **Instructions:** Noor's Bakery is a small home bakery in Lahore. This week they are selling a new cardamom-pistachio cake (Rs 1,800 for a 1 kg cake, pre-order 24 hours ahead, delivery within the city). Write an Instagram or WhatsApp caption that makes people want to order and tells them how.
- **Expected output:** A caption of 40–120 words. You may include up to 5 hashtags.
- **Criteria:**
  1. Describes the cake so a customer can picture it
  2. Includes the key facts: price, pre-order time, delivery
  3. Tells the customer clearly how to order
  4. Tone fits a small, friendly local bakery

### Customer service: late order response
- **Title:** Reply to a customer whose order arrived late
- **Industry/role:** Customer service, support assistant
- **Instructions:** A customer, Mr. Farhan, ordered school shoes for his son. They were promised for Monday but arrived on Thursday, after the school event. He has written an angry message asking why. You can offer a 15% discount on his next order or a full return. Write your reply.
- **Expected output:** A written reply of 80–200 words.
- **Criteria:**
  1. Acknowledges the problem and its effect on the customer
  2. Stays respectful and calm
  3. Offers a clear, accurate next step (discount or return)
  4. Easy to read and understand

### Administration: weekly schedule
- **Title:** Organize appointments into a clear schedule
- **Industry/role:** Administration, office assistant
- **Instructions:** Dr. Amna's clinic sent you this list for next week: staff meeting Monday 9:00–9:30; supplier call Tuesday 14:00; Mrs. Khan check-up Monday 11:00; equipment repair visit Wednesday morning (exact time not confirmed); Mr. Ali follow-up Tuesday 10:30; monthly report due Friday 17:00. Turn it into a clear schedule the clinic can follow.
- **Expected output:** A schedule organized by day and time, plus a short note on anything that needs confirming.
- **Criteria:**
  1. Every item from the list is included
  2. Items are in the correct day and time order
  3. Easy to scan at a glance
  4. Flags anything unclear or missing (such as the unconfirmed repair time)

## 4. Rubric

Each criterion gets exactly one result:

| Value stored | Label shown |
|---|---|
| `meets` | Meets the criterion |
| `partial` | Partially meets the criterion |
| `needs_evidence` | Needs further evidence |

- Each criterion can have a short evidence-based comment (max 500 characters). There is also optional overall feedback (max 2,000 characters).
- A review may be saved with some criteria not yet assessed; those show as "Not assessed yet".
- **No** automatic overall score, total, ranking, sorting by quality, or hiring recommendation.
- The review screen shows: "This is one work sample, not a verdict on the person's overall ability."

## 5. Access model

As decided in `docs/CLAUDE_BUILD_PROMPTS.md`:

- The browser never talks to Supabase. All data access happens in Next.js server code using the Supabase **secret key** (the current name for the service-role-level key; the legacy `service_role` key works the same way). The browser needs no Supabase key at all.
- RLS is enabled on all tables with no policies. Default grants to `anon` and `authenticated` are revoked.
- Candidate link `/c/[challengeId]`: view a published challenge and submit. It cannot list or read submissions or reviews.
- Employer link `/e/[challengeId]?key=[employerKey]`: view the challenge, list its submissions, read one, and save its review. The key is verified on every request and every server action.
- Employer key: 32 random bytes (base64url), generated on the server at publish. Only its SHA-256 hash is stored. It is compared with `crypto.timingSafeEqual`. A fast hash is enough because the key is high-entropy, not a password.
- The employer link is shown only on `/published/[challengeId]`, for 10 minutes after publishing (a refresh in that window still works), with "Save this link — it is your access to submissions" and a copy button. If it is lost, it cannot be recovered; the employer creates a new challenge.
- No public directory, search or listing of challenges or submissions.
- This is demo-level access. Real employer accounts are future work.

## 6. Data model

```
challenges
  id               uuid pk default gen_random_uuid()
  title            text not null (1–120)
  industry         text not null (1–80)
  instructions     text not null (1–4000)
  expected_output  text not null (1–1000)
  rubric_criteria  jsonb not null   -- [{ "id": "c1", "label": "..." }], 3–4 items, label 1–200
  employer_key_hash text not null
  status           text not null check (status in ('draft','published'))
  published_at     timestamptz
  created_at       timestamptz not null default now()

submissions
  id               uuid pk           -- generated by the client so a retried submit cannot duplicate
  challenge_id     uuid not null fk -> challenges(id) on delete cascade, indexed
  candidate_label  text null (≤ 80)
  response         text not null (1–10000)
  submitted_at     timestamptz not null default now()

reviews
  id                uuid pk default gen_random_uuid()
  submission_id     uuid not null UNIQUE fk -> submissions(id) on delete cascade
  criterion_results jsonb not null  -- { "c1": { "result": "meets", "comment": "..." }, ... }
  feedback          text null (≤ 2000)
  reviewed_at       timestamptz not null default now()
```

- In the MVP, the preview happens in the browser before anything is saved, and publish inserts the row as `published`. The `draft` status exists in the schema but no draft-saving feature is built.
- Reviews are upserted on `submission_id`.

## 7. Routes

| Route | Who | Purpose |
|---|---|---|
| `/` | Anyone | Plain-language landing page and "Create a challenge" |
| `/create` | Employer | Choose a template or "Start from a blank challenge" |
| `/create/[template]` | Employer | `bakery-caption`, `late-order-reply`, `weekly-schedule`, or `custom`. Form → preview → publish |
| `/published/[challengeId]` | Employer | Shows both links. The plain key is passed via a 10-minute, http-only cookie scoped to this path, set by the publish action, so it never appears in this page's URL. |
| `/c/[challengeId]` | Candidate | Write → review → confirmation (steps in one page) |
| `/e/[challengeId]?key=…` | Employer | Submissions list for this challenge |
| `/e/[challengeId]/s/[submissionId]?key=…` | Employer | One submission with the rubric form |

Failure behaviour:
- Unknown or unpublished challenge on `/c/…`: "This challenge link doesn't work. Check that you copied the whole link, or ask the employer for a new one."
- Wrong or missing key on `/e/…`: "This employer link isn't valid. Use the full link you saved when you published the challenge." The page never says whether the challenge exists.
- A submission ID that belongs to a different challenge: the same message as a wrong key.

## 8. Journeys

**Employer, create:** Landing → Create a challenge → pick "Customer service" → edit fields and criteria → Preview → Publish → copy both links.

**Candidate, submit:** Open candidate link → read task, expected output and "What the employer will look at" → optional name/reference → write → Review my answer → (Edit or) Submit → "Your answer was sent".

**Employer, review:** Open employer link → list of submissions (label or "Unnamed submission", submitted time, "Reviewed" or "Not reviewed yet") → open one → pick a result and add an optional comment per criterion → Save review → "Review saved" → refresh shows the same values → change and save again updates the same review.

## 9. Not in the MVP

AI scoring or decisions, rankings, overall scores, CV parsing, uploads, mandatory audio/video/microphone, Process Replay, keystroke logging, analytics or tracking, diagnosis or disability questions, employer accounts, editing published challenges, public listings, email notifications, deleting challenges in the UI.
