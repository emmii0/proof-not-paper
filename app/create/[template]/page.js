import { notFound } from "next/navigation";
import Link from "next/link";
import ChallengeForm from "@/components/ChallengeForm";
import { PageTitle } from "@/components/ui";
import { EMPTY_CHALLENGE, TEMPLATES } from "@/lib/templates";

export async function generateMetadata({ params }) {
  const { template } = await params;
  if (template === "custom") return { title: "Custom challenge" };
  return { title: TEMPLATES[template] ? `${TEMPLATES[template].name} challenge` : "Page not found" };
}

export default async function TemplatePage({ params }) {
  const { template } = await params;
  const t = TEMPLATES[template];
  if (!t && template !== "custom") notFound();

  const initial = t
    ? { title: t.title, industry: t.industry, instructions: t.instructions, expected_output: t.expected_output, criteria: [...t.criteria] }
    : EMPTY_CHALLENGE;

  return (
    <>
      <p className="mb-4">
        <Link href="/create" className="inline-block py-3">Back to all templates</Link>
      </p>
      <PageTitle lead={t ? "This is a starting point. Change any part to fit your job." : "Describe a real task from the job."}>
        {t ? `${t.name} challenge` : "Custom challenge"}
      </PageTitle>
      <ChallengeForm initial={initial} />
    </>
  );
}
