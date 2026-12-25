"use client";

import ReviewForm from "./ReviewForm";

const keepInPage = async () => ({
  ok: true,
  reviewed_at: new Date().toISOString(),
  message: "Saved in this demo only. It clears when you leave this page.",
});

export default function DemoReview(props) {
  return <ReviewForm {...props} onSave={keepInPage} />;
}
