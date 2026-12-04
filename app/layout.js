import { Atkinson_Hyperlegible_Next } from "next/font/google";
import Link from "next/link";
import { DEMO, IS_MOCK } from "@/lib/db";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600", "700"],
  adjustFontFallback: false,
});

export const metadata = {
  title: { default: "Proof, not paper", template: "%s · Proof, not paper" },
  description:
    "Hire on real work. Employers set a short practical task; candidates show what they can do without a CV.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={atkinson.variable}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold"
        >
          Skip to main content
        </a>
        <header className="border-b-2 border-ink/10">
          <div className="mx-auto flex max-w-5xl items-center px-5 py-4">
            <Link href="/" className="text-lg font-bold text-ink no-underline">
              Proof, not paper
            </Link>
          </div>
        </header>
        {IS_MOCK ? (
          <div className="border-b-2 border-amber bg-amber-tint">
            <div className="mx-auto max-w-5xl px-5 py-3 text-sm">
              <p>
                <strong>Demo mode:</strong> nothing is saved permanently yet. Data is kept in memory and can disappear
                at any time. Try the sample challenge as a{" "}
                <Link href={`/c/${DEMO.challengeId}`}>candidate</Link> or as the{" "}
                <Link href={`/e/${DEMO.challengeId}?key=${DEMO.employerKey}`}>employer</Link>.
              </p>
            </div>
          </div>
        ) : null}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 focus:outline-none">
          {children}
        </main>
        <footer className="border-t-2 border-ink/10">
          <p className="mx-auto max-w-5xl px-5 py-6 text-sm text-muted">
            A work sample shows one piece of work. It is not a verdict on anyone&apos;s overall ability.
          </p>
        </footer>
      </body>
    </html>
  );
}
