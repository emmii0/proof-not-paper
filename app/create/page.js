import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { TEMPLATES } from "@/lib/templates";

export const metadata = { title: "Create a challenge" };

export default function CreatePage() {
  return (
    <>
      <PageTitle lead="Start from a ready-made task and change anything you like, or write your own from scratch.">
        Create a challenge
      </PageTitle>
      <section aria-labelledby="templates" className="max-w-[44rem]">
        <h2 id="templates" className="text-xl font-bold">
          Choose a template
        </h2>
        <ul className="mt-4 space-y-4">
          {Object.entries(TEMPLATES).map(([slug, t]) => (
            <li key={slug}>
              <Link
                href={`/create/${slug}`}
                className="block rounded-md border-2 border-rule bg-white px-5 py-4 text-ink no-underline hover:border-ledger"
              >
                <span className="block text-lg font-bold text-ledger underline underline-offset-4">{t.name}</span>
                <span className="mt-1 block">{t.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="custom" className="mt-12 max-w-[44rem]">
        <h2 id="custom" className="text-xl font-bold">
          Create a custom challenge
        </h2>
        <p className="mt-2">Any role works: the same structure fits every industry.</p>
        <p className="mt-4">
          <Link href="/create/custom" className="font-semibold">
            Start a blank challenge
          </Link>
        </p>
      </section>
    </>
  );
}
