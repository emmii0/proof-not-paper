import Link from "next/link";
import { Button } from "@/components/ui";
import { DEMO, IS_MOCK } from "@/lib/db";

const STEPS = [
  {
    title: "You set a short task",
    text: "Pick a ready-made task or write your own: the situation, what to hand in, and 3 or 4 things you will look at.",
  },
  {
    title: "Candidates do the work",
    text: "They open a link, read the task and the criteria, and write their answer at their own pace. No account, no CV, no timer.",
  },
  {
    title: "You review the work itself",
    text: "Read each answer and mark every criterion as met, partly met, or needing more evidence. No scores, no rankings.",
  },
];

export default function Home() {
  return (
    <div className="space-y-14">
      <section className="max-w-[44rem] space-y-6">
        <h1 className="text-3xl font-bold tracking-[-0.01em]">Hire on real work, not paper.</h1>
        <p className="text-lg">
          Many people can do the job but are filtered out by CVs, degrees and timed tests. Proof, not paper lets you
          see what someone can actually do, through one short, practical task.
        </p>
        <Button href="/create">Create a challenge</Button>
        {IS_MOCK ? (
          <p className="text-sm text-muted">
            Demo mode: try a sample challenge as a <Link href={`/c/${DEMO.challengeId}`}>candidate</Link> or as
            the <Link href={`/e/${DEMO.challengeId}?key=${DEMO.employerKey}`}>employer</Link>.
          </p>
        ) : null}
      </section>

      <section aria-labelledby="how" className="max-w-[44rem]">
        <h2 id="how" className="text-xl font-bold">
          How it works
        </h2>
        <ol className="mt-6 space-y-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-turmeric font-bold">
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold">{s.title}</h3>
                <p className="mt-1">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="fair" className="max-w-[44rem] space-y-3">
        <h2 id="fair" className="text-xl font-bold">
          What candidates will never be asked for
        </h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>A CV, certificates or ID documents</li>
          <li>Video, audio or a microphone</li>
          <li>Anything about health or disability</li>
          <li>Finishing against a clock</li>
        </ul>
      </section>
    </div>
  );
}
