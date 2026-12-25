// Fixed, invented data for /demo. Those pages never touch the database, so they work while it is paused or down.
import { TEMPLATES } from "./templates";

const { title, industry, instructions, expected_output, criteria } = TEMPLATES["late-order-reply"];

export const DEMO_CHALLENGE = {
  title,
  industry,
  instructions,
  expected_output,
  rubric_criteria: criteria.map((label, i) => ({ id: `c${i + 1}`, label })),
};

export const DEMO_SUBMISSIONS = [
  {
    id: "ayesha",
    candidate_label: "Ayesha R.",
    submitted_at: "2026-12-04T11:20:00.000Z",
    response:
      "Dear Mr. Farhan,\n\nI am very sorry your son's shoes arrived on Thursday instead of Monday. I understand he missed wearing them for the school event, and that is disappointing for both of you.\n\nThe delay happened at our courier's depot. That is not an excuse; we should have told you as soon as we knew.\n\nTo make this right, you can choose:\n1. A full return. We will collect the shoes and refund you within 3 working days.\n2. Keep the shoes and get 15% off your next order. I will send the code today.\n\nPlease reply with your choice and I will arrange it straight away.\n\nKind regards,\nAyesha\nCustomer Support",
    review: {
      criterion_results: {
        c1: { result: "meets", comment: "Names the missed school event, not just the late parcel." },
        c2: { result: "meets", comment: "" },
        c3: { result: "partial", comment: "Both options are clear, but the 3-day refund isn't in the brief." },
        c4: { result: "meets", comment: "The numbered choices make it easy to reply." },
      },
      feedback: "",
      reviewed_at: "2026-12-05T06:30:00.000Z",
    },
  },
  {
    id: "unnamed",
    candidate_label: null,
    submitted_at: "2026-12-04T14:05:00.000Z",
    response:
      "Hello sir, sorry for late delivery. Courier problem. We can give 15% discount next time or you can return. Tell us what you want. Thank you.",
    review: null,
  },
  {
    id: "bilal",
    candidate_label: "Bilal K.",
    submitted_at: "2026-12-04T16:40:00.000Z",
    response:
      "Dear Mr. Farhan,\n\nThank you for writing to us, and you have every reason to be upset. Your son was looking forward to wearing his new shoes at the school event, and we let him down. I have two children myself and I know how much these days matter to them.\n\nWe promised Monday and did not deliver until Thursday. I am truly sorry.\n\nI would like to put this right. I can offer you something off your next order, or if you no longer want the shoes we can talk about sending them back. Please let me know how you feel and we will do our best for you.\n\nI hope your son enjoys the shoes, and I am sorry once again.\n\nWarm regards,\nBilal",
    review: null,
  },
];
