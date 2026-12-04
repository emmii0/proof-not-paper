"use client";

import { useState } from "react";
import { Button, INPUT_CLASS } from "./ui";

export default function CopyLink({ id, label, hint, url }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      document.getElementById(id)?.select();
      setStatus("Couldn't copy automatically. Select the link above and copy it yourself.");
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <textarea
        id={id}
        readOnly
        rows={2}
        value={url}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onFocus={(e) => e.target.select()}
        className={`${INPUT_CLASS} resize-none break-all font-normal`}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="secondary" onClick={copy}>
          Copy {label.toLowerCase()}
        </Button>
        <p role="status" className="font-semibold text-ledger">
          {status}
        </p>
      </div>
    </div>
  );
}
