import Link from "next/link";
import { Chip, formatDate } from "./ui";

// submissions: [{ id, candidate_label, submitted_at, reviewed }]; hrefFor(id) gives the review page.
export default function SubmissionList({ submissions, hrefFor }) {
  return (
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
              <Link href={hrefFor(s.id)} className="text-lg font-bold">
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
  );
}
