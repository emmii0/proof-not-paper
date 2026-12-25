import SubmissionList from "@/components/SubmissionList";
import { ChallengeSlip, InvalidEmployerLink, PageTitle } from "@/components/ui";
import { getChallengeForEmployer } from "@/lib/access";
import { listSubmissions } from "@/lib/db";

export const metadata = { title: "Submissions" };

export default async function SubmissionsPage({ params, searchParams }) {
  const { challengeId } = await params;
  const { key } = await searchParams;
  const c = await getChallengeForEmployer(challengeId, key);
  if (!c) return <InvalidEmployerLink />;

  const submissions = await listSubmissions(c.id);

  return (
    <div className="space-y-10">
      <PageTitle lead="Answers are listed in the order they arrived. Open one to review it.">Submissions</PageTitle>
      <div className="max-w-[44rem]">
        <ChallengeSlip challenge={{ ...c, criteria: c.rubric_criteria.map((r) => r.label) }} collapsible />
      </div>
      <SubmissionList submissions={submissions} hrefFor={(id) => `/e/${c.id}/s/${id}?key=${encodeURIComponent(key)}`} />
    </div>
  );
}
