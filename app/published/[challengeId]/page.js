import { cookies } from "next/headers";
import CopyLink from "@/components/CopyLink";
import { Alert, BadLink, PageTitle } from "@/components/ui";
import { getChallengeForCandidate } from "@/lib/access";
import { getOrigin } from "@/lib/origin";

export const metadata = { title: "Challenge published" };

export default async function PublishedPage({ params }) {
  const { challengeId } = await params;
  const challenge = await getChallengeForCandidate(challengeId);
  const key = (await cookies()).get(`pnp_key_${challengeId}`)?.value;

  if (!challenge || !key) {
    return (
      <BadLink title="These links can't be shown again">
        For safety, the employer link is only shown for a few minutes after you publish. Use the employer link you
        saved. If you lost it, create the challenge again.
      </BadLink>
    );
  }

  const origin = await getOrigin();
  const candidateUrl = `${origin}/c/${challengeId}`;
  const employerUrl = `${origin}/e/${challengeId}?key=${encodeURIComponent(key)}`;

  return (
    <div className="max-w-[44rem] space-y-10">
      <PageTitle lead={`“${challenge.title}” is live and can no longer be edited.`}>Your challenge is published</PageTitle>

      <section aria-labelledby="cand" className="space-y-4">
        <h2 id="cand" className="text-xl font-bold">
          1. Share with candidates
        </h2>
        <CopyLink
          id="candidate-link"
          label="Candidate link"
          hint="Send this by WhatsApp, email or a job post. Candidates can read the task and send an answer. They can't see anyone else's answers."
          url={candidateUrl}
        />
      </section>

      <section aria-labelledby="emp" className="space-y-4">
        <h2 id="emp" className="text-xl font-bold">
          2. Keep your employer link private
        </h2>
        <Alert tone="info" title="Save this link — it is your access to submissions">
          Anyone with this link can read the answers and your reviews. We can&apos;t show it again or recover it, so
          copy it somewhere safe now, such as a note to yourself.
        </Alert>
        <CopyLink id="employer-link" label="Employer link" url={employerUrl} />
      </section>
    </div>
  );
}
