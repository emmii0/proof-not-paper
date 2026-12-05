"use client";

import { useEffect, useState, useTransition } from "react";
import { publishChallenge } from "@/app/actions";
import { LIMITS, validateChallenge } from "@/lib/validate";
import ErrorSummary, { byField } from "./ErrorSummary";
import FocusHeading from "./FocusHeading";
import { Alert, Button, ChallengeSlip, Field, INPUT_CLASS } from "./ui";

export default function ChallengeForm({ initial }) {
  const [form, setForm] = useState(initial);
  const [mode, setMode] = useState("edit");
  const [errors, setErrors] = useState([]);
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();
  // The Add/Remove button disappears after use, so move focus to a criterion field instead of losing it.
  const [focusId, setFocusId] = useState(null);
  useEffect(() => {
    if (focusId) document.getElementById(focusId)?.focus();
  }, [focusId, form.criteria.length]);
  const err = byField(errors);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setCriterion = (i) => (e) =>
    setForm((f) => ({ ...f, criteria: f.criteria.map((c, j) => (j === i ? e.target.value : c)) }));
  const addCriterion = () => {
    setFocusId(`criterion-${form.criteria.length}`);
    setForm((f) => ({ ...f, criteria: [...f.criteria, ""] }));
  };
  const removeCriterion = (i) => {
    setFocusId(`criterion-${Math.min(i, form.criteria.length - 2)}`);
    setForm((f) => ({ ...f, criteria: f.criteria.filter((_, j) => j !== i) }));
  };

  function preview(e) {
    e.preventDefault();
    const { value, errors } = validateChallenge(form);
    setErrors(errors);
    if (errors.length) return;
    setForm(value);
    setMode("preview");
  }

  function publish() {
    if (pending) return;
    setFormError("");
    startTransition(async () => {
      const res = await publishChallenge(form);
      // On success the action redirects, so we only get here on failure.
      if (res?.errors) {
        setErrors(res.errors);
        setMode("edit");
      } else if (res?.formError) setFormError(res.formError);
    });
  }

  if (mode === "preview") {
    return (
      <div className="space-y-6">
        <FocusHeading className="text-xl font-bold">Check your challenge</FocusHeading>
        <p className="max-w-[44rem]">
          This is what candidates will see. After you publish, the challenge can&apos;t be changed, so every
          candidate is judged on the same criteria.
        </p>
        <div className="max-w-[44rem]">
          <ChallengeSlip challenge={form} headingLevel={3} />
        </div>
        {formError ? (
          <Alert tone="error" role="alert" title="Not published">
            {formError}
          </Alert>
        ) : null}
        <div className="flex flex-wrap gap-4">
          <Button onClick={publish} aria-disabled={pending}>
            {pending ? "Publishing…" : "Publish challenge"}
          </Button>
          <Button variant="secondary" onClick={() => setMode("edit")} disabled={pending}>
            Back to editing
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={preview} noValidate className="max-w-[44rem] space-y-8">
      <ErrorSummary errors={errors} />
      <Field id="title" label="Title" hint="A short name for the task." error={err.title}>
        {(p) => <input {...p} value={form.title} onChange={set("title")} maxLength={LIMITS.title} className={INPUT_CLASS} />}
      </Field>
      <Field id="industry" label="Industry or role" hint="For example: Customer service: support assistant." error={err.industry}>
        {(p) => <input {...p} value={form.industry} onChange={set("industry")} maxLength={LIMITS.industry} className={INPUT_CLASS} />}
      </Field>
      <Field id="instructions" label="Scenario and instructions" hint="Describe the situation and what the candidate should do. Use plain words." error={err.instructions}>
        {(p) => (
          <textarea {...p} rows={8} value={form.instructions} onChange={set("instructions")} maxLength={LIMITS.instructions} className={INPUT_CLASS} />
        )}
      </Field>
      <Field id="expected_output" label="What to hand in" hint="The form and rough length of the answer." error={err.expected_output}>
        {(p) => (
          <textarea {...p} rows={2} value={form.expected_output} onChange={set("expected_output")} maxLength={LIMITS.expected_output} className={INPUT_CLASS} />
        )}
      </Field>

      <fieldset className="space-y-5">
        <legend className="text-lg font-bold">Evaluation criteria</legend>
        <p className="text-muted">
          Use 3 or 4. Candidates see these before they start. Judge the work, not spelling or grammar, unless the job really needs it.
        </p>
        <ol className="space-y-5">
          {form.criteria.map((c, i) => (
            <li key={i} className="flex items-end gap-3">
              <div className="flex-1">
                <Field id={`criterion-${i}`} label={`Criterion ${i + 1}`} error={err[`criterion-${i}`]}>
                  {(p) => <input {...p} value={c} onChange={setCriterion(i)} maxLength={LIMITS.criterion} className={INPUT_CLASS} />}
                </Field>
              </div>
              {form.criteria.length > 3 ? (
                <Button variant="quiet" onClick={() => removeCriterion(i)} aria-label={`Remove criterion ${i + 1}`}>
                  Remove
                </Button>
              ) : null}
            </li>
          ))}
        </ol>
        {form.criteria.length < 4 ? (
          <Button variant="secondary" onClick={addCriterion}>
            Add a fourth criterion
          </Button>
        ) : null}
      </fieldset>

      <Button type="submit">Preview challenge</Button>
    </form>
  );
}
