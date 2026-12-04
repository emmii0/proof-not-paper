"use client";

import { useEffect, useRef } from "react";

// Lists every problem as a link to its field and takes focus when shown.
export default function ErrorSummary({ errors, message }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), [errors, message]);
  if (!errors?.length && !message) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="rounded-md border-l-4 border-danger bg-danger-tint px-4 py-3">
      <h2 className="font-bold">{message || "Fix these before you continue"}</h2>
      {errors?.length ? (
        <ul className="mt-2 list-disc space-y-1 pl-6">
          {errors.map((e) => (
            <li key={e.field + e.message}>
              <a href={`#${e.field}`} className="text-danger">
                {e.message}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Turns an errors array into { field: message } for inline display.
export const byField = (errors) => Object.fromEntries((errors || []).map((e) => [e.field, e.message]));
