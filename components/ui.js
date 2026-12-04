// Presentational building blocks (no hooks), usable from server and client components.
import Link from "next/link";

const BTN_BASE =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-semibold no-underline transition-colors disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";
const BTN_VARIANTS = {
  primary: "bg-ledger text-white hover:bg-ledger-dark aria-disabled:bg-ledger/70",
  secondary: "border-2 border-ink bg-white text-ink hover:bg-paper",
  quiet: "text-ledger underline underline-offset-4 hover:text-ledger-dark px-2",
};

export function Button({ variant = "primary", href, className = "", ...props }) {
  const cls = `${BTN_BASE} ${BTN_VARIANTS[variant]} ${className}`;
  return href ? <Link href={href} className={cls} {...props} /> : <button type="button" className={cls} {...props} />;
}

export const INPUT_CLASS =
  "block w-full rounded-md border-2 border-rule bg-white px-3 py-3 text-base text-ink aria-[invalid=true]:border-danger";

// children is a function that receives the props to spread on the control.
export function Field({ id, label, hint, error, optional, labelClass = "font-semibold", children }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={`block ${labelClass}`}>
        {label}
        {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="font-semibold text-danger">
          <span className="sr-only">Error: </span>
          {error}
        </p>
      ) : null}
      {children({ id, name: id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
    </div>
  );
}

const ALERT = {
  success: "border-ledger bg-ledger-tint",
  error: "border-danger bg-danger-tint",
  info: "border-indigo bg-indigo-tint",
};

export function Alert({ tone = "info", title, children, role }) {
  return (
    <div role={role} className={`rounded-md border-l-4 px-4 py-3 ${ALERT[tone]}`}>
      {title ? <p className="font-bold">{title}</p> : null}
      {children ? <div className={title ? "mt-1" : ""}>{children}</div> : null}
    </div>
  );
}

// The "work slip": the same view of the task for candidate and employer.
export function ChallengeSlip({ challenge, headingLevel = 2, collapsible = false }) {
  const H = `h${headingLevel}`;
  const body = (
    <>
      <div className="space-y-4 px-5 py-5">
        <div className="whitespace-pre-line">{challenge.instructions}</div>
        <div>
          <p className="font-semibold">What to hand in</p>
          <p className="whitespace-pre-line">{challenge.expected_output}</p>
        </div>
      </div>
      <div className="border-t-4 border-turmeric bg-turmeric/15 px-5 py-4">
        <p className="font-semibold">What the employer will look at</p>
        <ol className="mt-2 list-decimal space-y-1 pl-6">
          {challenge.criteria.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ol>
      </div>
    </>
  );
  return (
    <section aria-labelledby="slip-title" className="overflow-hidden rounded-xl border border-ink/20 bg-white">
      <div className="bg-ledger px-5 py-4 text-white">
        <p className="text-sm">{challenge.industry}</p>
        <H id="slip-title" className="mt-1 text-xl font-bold">
          {challenge.title}
        </H>
      </div>
      {collapsible ? (
        <details>
          <summary className="cursor-pointer px-5 py-3 font-semibold text-ledger underline underline-offset-4">
            Show the task and criteria
          </summary>
          {body}
        </details>
      ) : (
        body
      )}
    </section>
  );
}

const RESULT_STYLE = {
  meets: { cls: "bg-ledger-tint text-ledger border-ledger", icon: "✓", label: "Meets the criterion" },
  partial: { cls: "bg-amber-tint text-amber border-amber", icon: "◐", label: "Partially meets the criterion" },
  needs_evidence: { cls: "bg-indigo-tint text-indigo border-indigo", icon: "?", label: "Needs further evidence" },
};
export const resultStyle = (value) => RESULT_STYLE[value];

export function Chip({ tone = "neutral", children }) {
  const cls = tone === "done" ? "border-ledger bg-ledger-tint text-ledger" : "border-rule bg-white text-ink";
  return <span className={`inline-block rounded-full border-2 px-3 py-0.5 text-sm font-semibold ${cls}`}>{children}</span>;
}

// shortcut: dates are always shown in Pakistan time so server and client render the same text; use the viewer's zone once there are accounts.
const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Karachi",
});
export const formatDate = (iso) => `${DATE_FMT.format(new Date(iso))} (Pakistan time)`;

export function PageTitle({ children, lead }) {
  return (
    <div className="mb-8 max-w-[44rem]">
      <h1 className="text-2xl font-bold">{children}</h1>
      {lead ? <p className="mt-3 text-lg text-muted">{lead}</p> : null}
    </div>
  );
}

export function BadLink({ title, children }) {
  return (
    <div className="max-w-[44rem]">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-4">{children}</p>
      <p className="mt-6">
        <Link href="/">Go to the home page</Link>
      </p>
    </div>
  );
}

export function InvalidEmployerLink() {
  return (
    <BadLink title="This employer link isn't valid">
      Use the full link you saved when you published the challenge. If part of it is missing, the page can&apos;t open.
    </BadLink>
  );
}
