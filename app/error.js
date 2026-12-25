"use client";

import Link from "next/link";
import { Button } from "@/components/ui";

// Shown when a page can't load its data (for example, the database is unreachable). No technical details.
export default function ErrorPage({ retry }) {
  return (
    <div className="max-w-[44rem] space-y-4">
      <h1 className="text-2xl font-bold">This page couldn&apos;t load</h1>
      <p>Our database may be unavailable. Try again in a moment. You can still explore the demo.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => retry()}>Try again</Button>
        <Link href="/demo">Explore the demo</Link>
        <Link href="/">Go to the home page</Link>
      </div>
    </div>
  );
}
