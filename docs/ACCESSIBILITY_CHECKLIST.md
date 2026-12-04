# PROOF, NOT PAPER — Accessibility Checklist

We aim for WCAG 2.2 AA on the core workflow. We do **not** claim compliance: each item is marked only after it has actually been tested. Automated scans do not prove accessibility.

Status values: `PASS` · `FAIL` · `NOT TESTED` (every item starts as NOT TESTED). Phase 4 fills in the Status column.

Screens: Landing (L), Create/choose (C), Challenge form + preview (F), Published links (P), Candidate (K), Employer list (EL), Employer review (ER).

## 1. Structure and semantics

| # | Check | Screens | Status |
|---|---|---|---|
| 1.1 | `<html lang="en">` is set (the `lang`/`dir` attributes can change when Urdu content is added) | All | NOT TESTED |
| 1.2 | Each page has a unique, descriptive `<title>` | All | NOT TESTED |
| 1.3 | Landmarks: one `<header>`, one `<main>`, `<footer>`; `<nav>` only where there is navigation | All | NOT TESTED |
| 1.4 | Exactly one `<h1>`; heading levels are not skipped | All | NOT TESTED |
| 1.5 | A "Skip to main content" link is the first focusable element | All | NOT TESTED |
| 1.6 | Buttons are `<button>`, navigation is `<a href>`; no clickable `<div>`s | All | NOT TESTED |
| 1.7 | Criteria and submissions are real lists (`<ol>`/`<ul>`) | F, K, EL, ER | NOT TESTED |
| 1.8 | Multi-step candidate flow: on each step change, focus moves to the new step's heading | K | NOT TESTED |

## 2. Keyboard and focus

| # | Check | Screens | Status |
|---|---|---|---|
| 2.1 | Every action works with keyboard only (Tab, Shift+Tab, Enter, Space, arrow keys in radio groups) | All | NOT TESTED |
| 2.2 | Focus is always visible: a 3px ink outline with a 2px offset, never removed | All | NOT TESTED |
| 2.3 | Focus order follows the visual order | All | NOT TESTED |
| 2.4 | No keyboard traps | All | NOT TESTED |
| 2.5 | Focused elements are not hidden behind sticky content | All | NOT TESTED |
| 2.6 | Copy buttons work with the keyboard | P | NOT TESTED |
| 2.7 | Rubric: each criterion is a `<fieldset>` radio group; arrow keys move between options | ER | NOT TESTED |

## 3. Forms and validation

| # | Check | Screens | Status |
|---|---|---|---|
| 3.1 | Every input has a visible `<label>` tied to it with `for`/`id` | F, K, ER | NOT TESTED |
| 3.2 | Optional fields say "(optional)"; required fields say "(required)". Not shown by color or `*` alone | F, K, ER | NOT TESTED |
| 3.3 | Hints are linked with `aria-describedby` (for example "40–120 words", character limits) | F, K | NOT TESTED |
| 3.4 | Errors appear as text next to the field, linked with `aria-describedby`, with `aria-invalid="true"` | F, K, ER | NOT TESTED |
| 3.5 | On a failed submit, an error summary at the top lists each problem as a link to its field, and receives focus | F, K | NOT TESTED |
| 3.6 | Error messages say what to do ("Add at least 3 criteria"), not just "Invalid" | F, K, ER | NOT TESTED |
| 3.7 | Typed input is never lost on a validation error or a failed network request | F, K, ER | NOT TESTED |
| 3.8 | Submit/save buttons show "Sending…"/"Saving…" and are disabled while working; a double click creates nothing extra | F, K, ER | NOT TESTED |
| 3.9 | Character counters are not announced on every keystroke | F, K | NOT TESTED |
| 3.10 | Text areas grow, or are tall enough to read the whole answer without inner scrolling | K, ER | NOT TESTED |

## 4. Status messages and live regions

| # | Check | Screens | Status |
|---|---|---|---|
| 4.1 | "Link copied" is announced through a polite live region (`role="status"`) and also shown visually | P | NOT TESTED |
| 4.2 | "Review saved" and "Your answer was sent" are announced and also shown visually | K, ER | NOT TESTED |
| 4.3 | Save errors are announced (`role="alert"`) and stay on screen until fixed | F, K, ER | NOT TESTED |
| 4.4 | Nothing important disappears on a timer (no auto-dismissing toasts) | All | NOT TESTED |

## 5. Color, contrast and text

| # | Check | Screens | Status |
|---|---|---|---|
| 5.1 | Body text contrast ≥ 4.5:1 (palette pairs pre-checked, see IMPLEMENTATION_PLAN §3) | All | NOT TESTED |
| 5.2 | Input borders, focus rings and icons ≥ 3:1 against their background | All | NOT TESTED |
| 5.3 | Rubric results are shown with a text label and an icon shape, not color alone | ER, EL | NOT TESTED |
| 5.4 | "Reviewed / Not reviewed yet" status is written in words | EL | NOT TESTED |
| 5.5 | Links in body text are underlined | All | NOT TESTED |
| 5.6 | Text resizes to 200% browser zoom with no loss of content | All | NOT TESTED |
| 5.7 | Reflows at 320 CSS px wide with no horizontal scroll (except long URLs, which wrap) | All | NOT TESTED |
| 5.8 | Text spacing can be increased (WCAG 1.4.12) without clipping | All | NOT TESTED |
| 5.9 | Base font size 18px, line height ≥ 1.5, line length ≤ ~70 characters | All | NOT TESTED |

## 6. Touch and pointer

| # | Check | Screens | Status |
|---|---|---|---|
| 6.1 | Interactive targets are at least 48×48px, with at least 8px between them | All | NOT TESTED |
| 6.2 | The whole radio option row is clickable, not just the dot | ER | NOT TESTED |
| 6.3 | Nothing needs hover, drag or complex gestures | All | NOT TESTED |

## 7. Content and inclusion

| # | Check | Screens | Status |
|---|---|---|---|
| 7.1 | Plain language, short sentences, no hiring jargon | All | NOT TESTED |
| 7.2 | No countdown timer or time limit anywhere | K | NOT TESTED |
| 7.3 | No microphone, camera, video or audio is required | All | NOT TESTED |
| 7.4 | No question asks about disability, diagnosis or health | All | NOT TESTED |
| 7.5 | Candidates see the criteria before they write | K | NOT TESTED |
| 7.6 | Candidates can review and edit before submitting | K | NOT TESTED |
| 7.7 | Essential information is available as text (no image-only or audio-only content) | All | NOT TESTED |
| 7.8 | The only personal field is the optional name/reference, labelled "Name or reference (optional)" | K | NOT TESTED |
| 7.9 | The review page states "one work sample, not a verdict" | ER | NOT TESTED |
| 7.10 | Error pages (bad link, wrong key) are non-technical and say what to do next | K, EL, ER | NOT TESTED |

## 8. Motion

| # | Check | Screens | Status |
|---|---|---|---|
| 8.1 | No auto-playing animation; `prefers-reduced-motion` is respected | All | NOT TESTED |

## 9. Assistive technology (manual)

| # | Check | Status |
|---|---|---|
| 9.1 | NVDA + Firefox or Chrome on Windows: complete the candidate journey | NOT TESTED |
| 9.2 | NVDA: complete an employer review | NOT TESTED |
| 9.3 | TalkBack on Android Chrome: candidate journey | NOT TESTED |
| 9.4 | Windows High Contrast / forced colors: focus and radio states still visible | NOT TESTED |

Manual screen-reader recommendation: for each journey, listen for (a) every field's label and hint being read on focus, (b) each criterion's group name being read when entering its radio group, (c) "Link copied", "Review saved" and "Your answer was sent" being announced.

## 10. Tools

- Keyboard-only walkthroughs and accessibility-tree inspection through Playwright / the built-in browser (Phases 3–4).
- axe-core scan, if it can be run without adding a project dependency. Results are treated as hints, not proof.
- Contrast ratios computed for every palette pair (IMPLEMENTATION_PLAN §3).
