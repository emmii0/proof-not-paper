"use client";

import { useRef, useState, useTransition } from "react";
import { submitResponse } from "@/app/actions";
import { LIMITS, validateSubmission } from "@/lib/validate";
import ErrorSummary, { byField } from "./ErrorSummary";
import FocusHeading from "./FocusHeading";
import { Alert, Button, ChallengeSlip, Field, INPUT_CLASS } from "./ui";

export default function CandidateFlow({ challenge }) {
  const [step, setStep] = useState("write");
  const [label, setLabel] = useState("");
  const [response, setResponse] = useState("");
  const [errors, setErrors] = useState([]);
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();
  // One id per attempt, so a double click or retry cannot create two submissions.
  const submissionId = useRef(null);
  const err = byField(errors);

  function review(e) {
    e.preventDefault();
    const { errors } = validateSubmission({ candidate_label: label, response });
    setErrors(errors);
    if (!errors.length) setStep("review");
  }

  function submit() {
    if (pending) return;
    setFormError("");
    submissionId.current ??= crypto.randomUUID();
    startTransition(async () => {
      try {
        const res = await submitResponse({
          id: submissionId.current,
          challengeId: challenge.id,
          candidate_label: label,
          response,
        });
        if (res?.ok) setStep("done");
        else if (res?.errors) {
          setErrors(res.errors);
          setStep("write");
        } else setFormError(res?.formError || "Your answer wasn't sent. Check your connection and try again.");
      } catch {
        setFormError("Your answer wasn't sent. Check your connection and try again.");
      }
    });
  }

  if (step === "done") {
    return (
      <div className="max-w-[44rem] space-y-4">
        <FocusHeading as="h1" className="text-2xl font-bold">
          Your answer was sent
        </FocusHeading>
        <Alert tone="success">
          The employer can now read your answer for “{challenge.title}”. You don&apos;t need to do anything else.
        </Alert>
        <p>You can close this page.</p>
      </div>
    );
  }

  if (step === "review") {
    return (
      <div className="max-w-[44rem] space-y-6">
        <FocusHeading as="h1" className="text-2xl font-bold">
          Check your answer before you send it
        </FocusHeading>
        <p>You can still change anything. Once you send it, you can&apos;t edit it.</p>
        <dl className="space-y-4 rounded-xl border border-ink/20 bg-white px-5 py-5">
          <div>
            <dt className="font-semibold">Name or reference</dt>
            <dd>{label.trim() || "Not given"}</dd>
          </div>
          <div>
            <dt className="font-semibold">Your answer</dt>
            <dd className="mt-1 whitespace-pre-line">{response.trim()}</dd>
          </div>
        </dl>
        {formError ? (
          <Alert tone="error" role="alert" title="Not sent">
            {formError}
          </Alert>
        ) : null}
        <div className="flex flex-wrap gap-4">
          <Button onClick={submit} aria-disabled={pending}>
            {pending ? "Sending…" : "Send my answer"}
          </Button>
          <Button variant="secondary" onClick={() => setStep("write")} disabled={pending}>
            Edit my answer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="max-w-[44rem] space-y-3">
        <h1 className="text-2xl font-bold">Show what you can do</h1>
        <p className="text-lg">
          Read the task, then write your answer below. There is no time limit. You can check your answer before you send it.
        </p>
      </div>
      <div className="max-w-[44rem]">
        <ChallengeSlip challenge={challenge} />
      </div>
      <form onSubmit={review} noValidate className="max-w-[44rem] space-y-8">
        <ErrorSummary errors={errors} />
        <h2 className="text-xl font-bold">Your answer</h2>
        <Field
          id="candidate_label"
          label="Name or reference"
          optional
          hint="Helps the employer tell answers apart. A first name or any reference is fine."
          error={err.candidate_label}
        >
          {(p) => (
            <input {...p} value={label} onChange={(e) => setLabel(e.target.value)} maxLength={LIMITS.candidate_label} autoComplete="off" className={INPUT_CLASS} />
          )}
        </Field>
        <Field id="response" label="Your answer" hint={challenge.expected_output} error={err.response}>
          {(p) => (
            <textarea {...p} rows={12} value={response} onChange={(e) => setResponse(e.target.value)} maxLength={LIMITS.response} className={INPUT_CLASS} />
          )}
        </Field>
        <Button type="submit">Check my answer</Button>
      </form>
    </div>
  );
}
