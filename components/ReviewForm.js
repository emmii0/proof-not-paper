"use client";

import { useState, useTransition } from "react";
import { saveReview } from "@/app/actions";
import { LIMITS, RESULT_OPTIONS } from "@/lib/validate";
import ErrorSummary, { byField } from "./ErrorSummary";
import { Alert, Button, Field, INPUT_CLASS, formatDate, resultStyle } from "./ui";

export default function ReviewForm({ challengeId, submissionId, employerKey, criteria, initial, onSave = saveReview }) {
  const [results, setResults] = useState(() =>
    Object.fromEntries(
      criteria.map((c) => [c.id, { result: initial?.criterion_results?.[c.id]?.result ?? null, comment: initial?.criterion_results?.[c.id]?.comment ?? "" }])
    )
  );
  const [feedback, setFeedback] = useState(initial?.feedback ?? "");
  const [savedAt, setSavedAt] = useState(initial?.reviewed_at ?? null);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState([]);
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();
  const err = byField(errors);

  const update = (id, patch) => {
    setResults((r) => ({ ...r, [id]: { ...r[id], ...patch } }));
    setStatus("");
  };

  function save(e) {
    e.preventDefault();
    if (pending) return;
    setFormError("");
    setStatus("");
    startTransition(async () => {
      try {
        const res = await onSave({ challengeId, submissionId, key: employerKey, criterion_results: results, feedback });
        if (res?.ok) {
          setErrors([]);
          setSavedAt(res.reviewed_at);
          setStatus(res.message ?? "Review saved.");
        } else if (res?.errors) setErrors(res.errors);
        else setFormError(res?.formError || "The review wasn't saved. Try again.");
      } catch {
        setFormError("The review wasn't saved. Check your connection and try again.");
      }
    });
  }

  return (
    <form onSubmit={save} noValidate className="space-y-8">
      <ErrorSummary errors={errors} />
      <p className="text-muted">
        Judge each criterion from the answer alone. Unassessed criteria can be left for later.
      </p>
      <ol className="space-y-8">
        {criteria.map((c, i) => (
          <li key={c.id}>
            <fieldset className="space-y-3">
              <legend className="font-bold">
                {i + 1}. {c.label}
              </legend>
              <div className="space-y-2">
                {RESULT_OPTIONS.map((o) => {
                  const checked = results[c.id].result === o.value;
                  const s = resultStyle(o.value);
                  return (
                    <label
                      key={o.value}
                      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md border-2 px-3 py-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${checked ? s.cls : "border-rule bg-white"}`}
                    >
                      <input
                        type="radio"
                        name={`result-${c.id}`}
                        value={o.value}
                        checked={checked}
                        onChange={() => update(c.id, { result: o.value })}
                        className="size-5 accent-ink focus-visible:outline-none"
                      />
                      <span aria-hidden="true" className="w-5 text-center font-bold">
                        {s.icon}
                      </span>
                      <span className={checked ? "font-semibold" : ""}>{o.label}</span>
                    </label>
                  );
                })}
              </div>
              {results[c.id].result ? (
                <Button variant="quiet" onClick={() => update(c.id, { result: null })} className="min-h-10 text-sm">
                  Clear result for criterion {i + 1}
                </Button>
              ) : (
                <p className="text-sm text-muted">Not assessed yet.</p>
              )}
              <Field
                id={`comment-${c.id}`}
                label={`Comment on criterion ${i + 1}`}
                optional
                hint="Point to something in the answer."
                labelClass="font-normal"
                error={err[`comment-${c.id}`]}
              >
                {(p) => (
                  <textarea
                    {...p}
                    rows={2}
                    value={results[c.id].comment}
                    onChange={(e) => update(c.id, { comment: e.target.value })}
                    maxLength={LIMITS.comment}
                    className={INPUT_CLASS}
                  />
                )}
              </Field>
            </fieldset>
          </li>
        ))}
      </ol>
      <Field id="feedback" label="Overall feedback" optional error={err.feedback}>
        {(p) => (
          <textarea {...p} rows={4} value={feedback} onChange={(e) => { setFeedback(e.target.value); setStatus(""); }} maxLength={LIMITS.feedback} className={INPUT_CLASS} />
        )}
      </Field>
      {formError ? (
        <Alert tone="error" role="alert" title="Not saved">
          {formError}
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" aria-disabled={pending}>
          {pending ? "Saving…" : "Save review"}
        </Button>
        <p role="status" className="font-semibold text-ledger">
          {status}
        </p>
      </div>
      {savedAt ? <p className="text-sm text-muted">Last saved {formatDate(savedAt)}.</p> : null}
    </form>
  );
}
