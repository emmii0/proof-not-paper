import Link from "next/link";
import { ChallengeSlip, formatDate } from "./ui";

// One answer beside its rubric. children is the review form.
export default function AnswerReview({ challenge, submission, backHref, children }) {
  return (
    <div className="space-y-8">
      <p>
        <Link href={backHref} className="inline-block py-3">Back to all submissions</Link>
      </p>
      <div className="max-w-[44rem]">
        <h1 className="text-2xl font-bold">Review: {submission.candidate_label || "Unnamed answer"}</h1>
        <p className="mt-2 text-muted">Sent {formatDate(submission.submitted_at)}</p>
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="space-y-6">
          <ChallengeSlip challenge={{ ...challenge, criteria: challenge.rubric_criteria.map((r) => r.label) }} collapsible />
          <section aria-labelledby="answer" className="rounded-xl border border-ink/20 bg-white px-5 py-5">
            <h2 id="answer" className="text-xl font-bold">
              The answer
            </h2>
            <div className="mt-3 max-w-[65ch] whitespace-pre-line">{submission.response}</div>
          </section>
        </div>
        <section aria-labelledby="rubric" className="space-y-4">
          <h2 id="rubric" className="text-xl font-bold">
            Your review
          </h2>
          <p className="rounded-md bg-turmeric/20 px-4 py-3">
            This is one work sample, not a verdict on the person&apos;s overall ability.
          </p>
          {children}
        </section>
      </div>
    </div>
  );
}
