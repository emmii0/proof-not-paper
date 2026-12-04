import CandidateFlow from "@/components/CandidateFlow";
import { BadLink } from "@/components/ui";
import { getChallengeForCandidate } from "@/lib/access";

export const metadata = { title: "Work sample" };

export default async function CandidatePage({ params }) {
  const { challengeId } = await params;
  const c = await getChallengeForCandidate(challengeId);
  if (!c) {
    return (
      <BadLink title="This challenge link doesn't work">
        Check that you copied the whole link, or ask the employer for a new one.
      </BadLink>
    );
  }
  return (
    <CandidateFlow
      challenge={{
        id: c.id,
        title: c.title,
        industry: c.industry,
        instructions: c.instructions,
        expected_output: c.expected_output,
        criteria: c.rubric_criteria.map((r) => r.label),
      }}
    />
  );
}
