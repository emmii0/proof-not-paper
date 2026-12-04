import Link from "next/link";
import { ChallengeSlip, Chip, InvalidEmployerLink, PageTitle, formatDate } from "@/components/ui";
import { getChallengeForEmployer } from "@/lib/access";
import { listSubmissions } from "@/lib/db";

export const metadata = { title: "Submissions" };

export default async function SubmissionsPage({ params, searchParams }) {
  const { challengeId } = await params;
  const { key } = await searchParams;
  const c = await getChallengeForEmployer(challengeId, key);
  if (!c) return <InvalidEmployerLink />;

  const submissions = await listSubmissions(c.id);
  const k = encodeURIComponent(key);

  return (
    <div className="space-y-10">
      <PageTitle lead="Answers are listed in the order they arrived. Open one to review it.">Submissions</PageTitle>
      <div className="max-w-[44rem]">
        <ChallengeSlip challenge={{ ...c, criteria: c.rubric_criteria.map((r) => r.label) }} collapsible />
      </div>
      <section aria-labelledby="list" className="max-w-[44rem]">
        <h2 id="list" className="text-xl font-bold">
          {submissions.length === 1 ? "1 answer" : `${submissions.length} answers`}
        </h2>
        {submissions.length === 0 ? (
          <p className="mt-4">
            No answers yet. Share the candidate link; answers will appear here. Refresh this page to check again.
          </p>
        ) : (
          <ol className="mt-4 space-y-3">
            {submissions.map((s, i) => (
              <li key={s.id} className="rounded-md border-2 border-rule bg-white px-5 py-4">
                <Link href={`/e/${c.id}/s/${s.id}?key=${k}`} className="text-lg font-bold">
                  {s.candidate_label || `Unnamed answer ${i + 1}`}
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  <span>Sent {formatDate(s.submitted_at)}</span>
                  <Chip tone={s.reviewed ? "done" : "neutral"}>{s.reviewed ? "Reviewed" : "Not reviewed yet"}</Chip>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
