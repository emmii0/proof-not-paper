import AnswerReview from "@/components/AnswerReview";
import ReviewForm from "@/components/ReviewForm";
import { InvalidEmployerLink } from "@/components/ui";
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

  return (
    <AnswerReview challenge={c} submission={s} backHref={`/e/${c.id}?key=${encodeURIComponent(key)}`}>
      <ReviewForm challengeId={c.id} submissionId={s.id} employerKey={key} criteria={c.rubric_criteria} initial={review} />
    </AnswerReview>
  );
}
