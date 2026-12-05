import Link from "next/link";
import ReviewForm from "@/components/ReviewForm";
import { ChallengeSlip, InvalidEmployerLink, formatDate } from "@/components/ui";
import { getChallengeForEmployer } from "@/lib/access";
import { getReview, getSubmission } from "@/lib/db";
import { isUuid } from "@/lib/validate";

export const metadata = { title: "Review an answer" };

export default async function ReviewPage({ params, searchParams }) {
  const { challengeId, submissionId } = await params;
  const { key } = await searchParams;
  const c = await getChallengeForEmployer(challengeId, key);
  const s = c && isUuid(submissionId) ? await getSubmission(c.id, submissionId) : null;
  if (!s) return <InvalidEmployerLink />;

  const review = await getReview(s.id);
  const name = s.candidate_label || "Unnamed answer";

  return (
    <div className="space-y-8">
      <p>
        <Link href={`/e/${c.id}?key=${encodeURIComponent(key)}`} className="inline-block py-3">Back to all submissions</Link>
      </p>
      <div className="max-w-[44rem]">
        <h1 className="text-2xl font-bold">Review: {name}</h1>
        <p className="mt-2 text-muted">Sent {formatDate(s.submitted_at)}</p>
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="space-y-6">
          <ChallengeSlip challenge={{ ...c, criteria: c.rubric_criteria.map((r) => r.label) }} collapsible />
          <section aria-labelledby="answer" className="rounded-xl border border-ink/20 bg-white px-5 py-5">
            <h2 id="answer" className="text-xl font-bold">
              The answer
            </h2>
            <div className="mt-3 max-w-[65ch] whitespace-pre-line">{s.response}</div>
          </section>
        </div>
        <section aria-labelledby="rubric" className="space-y-4">
          <h2 id="rubric" className="text-xl font-bold">
            Your review
          </h2>
          <p className="rounded-md bg-turmeric/20 px-4 py-3">
            This is one work sample, not a verdict on the person&apos;s overall ability.
          </p>
          <ReviewForm
            challengeId={c.id}
            submissionId={s.id}
            employerKey={key}
            criteria={c.rubric_criteria}
            initial={review}
          />
        </section>
      </div>
    </div>
  );
}
