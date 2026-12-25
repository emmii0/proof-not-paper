import { notFound } from "next/navigation";
import AnswerReview from "@/components/AnswerReview";
import DemoReview from "@/components/DemoReview";
import { DEMO_CHALLENGE, DEMO_SUBMISSIONS } from "@/lib/demoData";

export const metadata = { title: "Demo: review an answer" };

export const generateStaticParams = () => DEMO_SUBMISSIONS.map((s) => ({ submissionId: s.id }));

export default async function DemoReviewPage({ params }) {
  const { submissionId } = await params;
  const submission = DEMO_SUBMISSIONS.find((s) => s.id === submissionId);
  if (!submission) notFound();

  return (
    <AnswerReview challenge={DEMO_CHALLENGE} submission={submission} backHref="/demo">
      <DemoReview criteria={DEMO_CHALLENGE.rubric_criteria} initial={submission.review} />
    </AnswerReview>
  );
}
