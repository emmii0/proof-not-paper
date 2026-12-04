"use client";

import { useEffect, useRef } from "react";

// A heading that takes focus when it mounts, so screen readers announce a new step.
export default function FocusHeading({ as: H = "h2", className = "", children }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <H ref={ref} tabIndex={-1} className={`focus:outline-none ${className}`}>
      {children}
    </H>
  );
}
