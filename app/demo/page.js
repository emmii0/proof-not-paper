import SubmissionList from "@/components/SubmissionList";
import { ChallengeSlip, PageTitle } from "@/components/ui";
import { DEMO_CHALLENGE, DEMO_SUBMISSIONS } from "@/lib/demoData";

export const metadata = { title: "Demo" };

export default function DemoPage() {
  return (
    <div className="space-y-10">
      <PageTitle lead="You are the employer. Three people did the same short task. Open an answer and judge the work.">
        Explore the demo
      </PageTitle>
      <div className="max-w-[44rem]">
        <ChallengeSlip challenge={{ ...DEMO_CHALLENGE, criteria: DEMO_CHALLENGE.rubric_criteria.map((r) => r.label) }} collapsible />
      </div>
      <SubmissionList
        submissions={DEMO_SUBMISSIONS.map((s) => ({ ...s, reviewed: Boolean(s.review) }))}
        hrefFor={(id) => `/demo/s/${id}`}
      />
    </div>
  );
}
