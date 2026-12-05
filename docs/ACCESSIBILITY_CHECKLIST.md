# PROOF, NOT PAPER — Accessibility Checklist

We aim for WCAG 2.2 AA on the core workflow. We do **not** claim compliance: each item is marked only after it has actually been tested. Automated scans do not prove accessibility.

Status values: `PASS` · `FAIL` · `NOT TESTED` (every item starts as NOT TESTED). Filled in during Phase 4 (5 Dec 2026) on the dev server in demo mode, using Chromium (Playwright) and axe-core 4.14.1 (0 WCAG A/AA violations across 18 page states). Not tested with real users or real screen readers.

Screens: Landing (L), Create/choose (C), Challenge form + preview (F), Published links (P), Candidate (K), Employer list (EL), Employer review (ER).

## 1. Structure and semantics

| # | Check | Screens | Status |
|---|---|---|---|
| 1.1 | `<html lang="en">` is set (the `lang`/`dir` attributes can change when Urdu content is added) | All | PASS |
| 1.2 | Each page has a unique, descriptive `<title>` | All | PASS |
| 1.3 | Landmarks: one `<header>`, one `<main>`, `<footer>`; `<nav>` only where there is navigation | All | PASS (demo banner moved into a labelled `<aside>` in Phase 4) |
| 1.4 | Exactly one `<h1>`; heading levels are not skipped | All | PASS |
| 1.5 | A "Skip to main content" link is the first focusable element | All | PASS |
| 1.6 | Buttons are `<button>`, navigation is `<a href>`; no clickable `<div>`s | All | PASS |
| 1.7 | Criteria and submissions are real lists (`<ol>`/`<ul>`) | F, K, EL, ER | PASS |
| 1.8 | Multi-step candidate flow: on each step change, focus moves to the new step's heading | K | PASS |

## 2. Keyboard and focus

| # | Check | Screens | Status |
|---|---|---|---|
| 2.1 | Every action works with keyboard only (Tab, Shift+Tab, Enter, Space, arrow keys in radio groups) | All | PASS |
| 2.2 | Focus is always visible: a 3px ink outline with a 2px offset, never removed | All | PASS |
| 2.3 | Focus order follows the visual order | All | PASS |
| 2.4 | No keyboard traps | All | PASS |
| 2.5 | Focused elements are not hidden behind sticky content | All | PASS (no sticky content) |
| 2.6 | Copy buttons work with the keyboard | P | PASS |
| 2.7 | Rubric: each criterion is a `<fieldset>` radio group; arrow keys move between options | ER | PASS |

## 3. Forms and validation

| # | Check | Screens | Status |
|---|---|---|---|
| 3.1 | Every input has a visible `<label>` tied to it with `for`/`id` | F, K, ER | PASS |
| 3.2 | Optional fields say "(optional)"; required fields say "(required)". Not shown by color or `*` alone | F, K, ER | FAIL (low): optional fields say "(optional)"; required fields are not marked "(required)". Kept: most fields are required, and errors name the field |
| 3.3 | Hints are linked with `aria-describedby` (for example "40–120 words", character limits) | F, K | PASS |
| 3.4 | Errors appear as text next to the field, linked with `aria-describedby`, with `aria-invalid="true"` | F, K, ER | PASS |
| 3.5 | On a failed submit, an error summary at the top lists each problem as a link to its field, and receives focus | F, K | PASS |
| 3.6 | Error messages say what to do ("Add at least 3 criteria"), not just "Invalid" | F, K, ER | PASS |
| 3.7 | Typed input is never lost on a validation error or a failed network request | F, K, ER | PASS for validation errors; network failure NOT TESTED |
| 3.8 | Submit/save buttons show "Sending…"/"Saving…" and are disabled while working; a double click creates nothing extra | F, K, ER | PASS (`aria-disabled` plus a pending guard; the client-generated id makes a repeat send idempotent) |
| 3.9 | Character counters are not announced on every keystroke | F, K | PASS (no live counters; `maxLength` only) |
| 3.10 | Text areas grow, or are tall enough to read the whole answer without inner scrolling | K, ER | PASS (answer box is 12 rows; very long answers scroll inside it) |

## 4. Status messages and live regions

| # | Check | Screens | Status |
|---|---|---|---|
| 4.1 | "Link copied" is announced through a polite live region (`role="status"`) and also shown visually | P | PASS |
| 4.2 | "Review saved" and "Your answer was sent" are announced and also shown visually | K, ER | PASS |
| 4.3 | Save errors are announced (`role="alert"`) and stay on screen until fixed | F, K, ER | PASS |
| 4.4 | Nothing important disappears on a timer (no auto-dismissing toasts) | All | PASS |

## 5. Color, contrast and text

| # | Check | Screens | Status |
|---|---|---|---|
| 5.1 | Body text contrast ≥ 4.5:1 (palette pairs pre-checked, see IMPLEMENTATION_PLAN §3) | All | PASS (axe: 0 contrast failures) |
| 5.2 | Input borders, focus rings and icons ≥ 3:1 against their background | All | PASS |
| 5.3 | Rubric results are shown with a text label and an icon shape, not color alone | ER, EL | PASS |
| 5.4 | "Reviewed / Not reviewed yet" status is written in words | EL | PASS |
| 5.5 | Links in body text are underlined | All | PASS |
| 5.6 | Text resizes to 200% browser zoom with no loss of content | All | PASS (200% text at 1280 and 640px: no overflow) |
| 5.7 | Reflows at 320 CSS px wide with no horizontal scroll (except long URLs, which wrap) | All | PASS |
| 5.8 | Text spacing can be increased (WCAG 1.4.12) without clipping | All | PASS after Phase 4 fix (a long h1 word overflowed by 9px at 320px) |
| 5.9 | Base font size 18px, line height ≥ 1.5, line length ≤ ~70 characters | All | PASS |

## 6. Touch and pointer

| # | Check | Screens | Status |
|---|---|---|---|
| 6.1 | Interactive targets are at least 48×48px, with at least 8px between them | All | PASS for buttons, radio rows and back links (≥48px); inline text links are smaller (WCAG 2.5.8 inline exception) |
| 6.2 | The whole radio option row is clickable, not just the dot | ER | PASS |
| 6.3 | Nothing needs hover, drag or complex gestures | All | PASS |

## 7. Content and inclusion

| # | Check | Screens | Status |
|---|---|---|---|
| 7.1 | Plain language, short sentences, no hiring jargon | All | PASS (own review; no user testing) |
| 7.2 | No countdown timer or time limit anywhere | K | PASS |
| 7.3 | No microphone, camera, video or audio is required | All | PASS |
| 7.4 | No question asks about disability, diagnosis or health | All | PASS |
| 7.5 | Candidates see the criteria before they write | K | PASS |
| 7.6 | Candidates can review and edit before submitting | K | PASS |
| 7.7 | Essential information is available as text (no image-only or audio-only content) | All | PASS (icons are aria-hidden, with a text label) |
| 7.8 | The only personal field is the optional name/reference, labelled "Name or reference (optional)" | K | PASS |
| 7.9 | The review page states "one work sample, not a verdict" | ER | PASS |
| 7.10 | Error pages (bad link, wrong key) are non-technical and say what to do next | K, EL, ER | PASS |

## 8. Motion

| # | Check | Screens | Status |
|---|---|---|---|
| 8.1 | No auto-playing animation; `prefers-reduced-motion` is respected | All | PASS (no animation; reduced-motion rule present) |

## 9. Assistive technology (manual)

| # | Check | Status |
|---|---|---|
| 9.1 | NVDA + Firefox or Chrome on Windows: complete the candidate journey | NOT TESTED |
| 9.2 | NVDA: complete an employer review | NOT TESTED |
| 9.3 | TalkBack on Android Chrome: candidate journey | NOT TESTED |
| 9.4 | Windows High Contrast / forced colors: focus and radio states still visible | PASS (Chromium forced-colors emulation only; not real Windows High Contrast) |

Manual screen-reader recommendation (9.1–9.3 still to do): NVDA (free) with Chrome on Windows, and TalkBack on an Android phone. Use only the keyboard or swipe gestures. Publish a template, open the candidate link, write, check and send an answer, then open the employer link and save a review. Pass if for each journey, listen for (a) every field's label and hint being read on focus, (b) each criterion's group name being read when entering its radio group, (c) "Link copied", "Review saved" and "Your answer was sent" being announced.

## 10. Tools

- Keyboard-only walkthroughs and accessibility-tree inspection through Playwright / the built-in browser (Phases 3–4).
- axe-core scan, if it can be run without adding a project dependency. Results are treated as hints, not proof.
- Contrast ratios computed for every palette pair (IMPLEMENTATION_PLAN §3).
