export const metadata = { title: "Challenge" };

export default async function CandidatePage({ params }) {
  await params;
  return (
    <div className="max-w-[44rem]">
      <h1 className="text-2xl font-bold">This challenge link doesn&apos;t work</h1>
      <p className="mt-4">Check that you copied the whole link, or ask the employer for a new one.</p>
    </div>
  );
}
