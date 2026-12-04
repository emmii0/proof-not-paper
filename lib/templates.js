// Challenge templates. Every template has the same shape as a custom challenge.
export const TEMPLATES = {
  "bakery-caption": {
    name: "Digital marketing",
    summary: "Write a product caption for a small bakery.",
    title: "Write a product caption for a small bakery",
    industry: "Digital marketing: social media assistant",
    instructions:
      "Noor's Bakery is a small home bakery in Lahore. This week they are selling a new cardamom-pistachio cake: Rs 1,800 for a 1 kg cake, pre-order 24 hours ahead, delivery within the city.\n\nWrite an Instagram or WhatsApp caption that makes people want to order and tells them how.",
    expected_output: "A caption of 40–120 words. You may include up to 5 hashtags.",
    criteria: [
      "Describes the cake so a customer can picture it",
      "Includes the key facts: price, pre-order time and delivery",
      "Tells the customer clearly how to order",
      "Tone fits a small, friendly local bakery",
    ],
  },
  "late-order-reply": {
    name: "Customer service",
    summary: "Draft a respectful reply to a customer whose order arrived late.",
    title: "Reply to a customer whose order arrived late",
    industry: "Customer service: support assistant",
    instructions:
      "A customer, Mr. Farhan, ordered school shoes for his son. They were promised for Monday but arrived on Thursday, after the school event. He has written an angry message asking why.\n\nYou can offer a 15% discount on his next order or a full return. Write your reply.",
    expected_output: "A written reply of 80–200 words.",
    criteria: [
      "Acknowledges the problem and its effect on the customer",
      "Stays respectful and calm",
      "Offers a clear, accurate next step (discount or return)",
      "Easy to read and understand",
    ],
  },
  "weekly-schedule": {
    name: "Administration",
    summary: "Organize a short list of appointments and tasks into a clear schedule.",
    title: "Organize appointments into a clear schedule",
    industry: "Administration: office assistant",
    instructions:
      "Dr. Amna's clinic sent you this list for next week:\n- Staff meeting, Monday 9:00–9:30\n- Supplier call, Tuesday 14:00\n- Mrs. Khan check-up, Monday 11:00\n- Equipment repair visit, Wednesday morning (exact time not confirmed)\n- Mr. Ali follow-up, Tuesday 10:30\n- Monthly report due, Friday 17:00\n\nTurn it into a clear schedule the clinic can follow.",
    expected_output: "A schedule organized by day and time, plus a short note on anything that needs confirming.",
    criteria: [
      "Every item from the list is included",
      "Items are in the correct day and time order",
      "Easy to scan at a glance",
      "Flags anything unclear or missing, such as the unconfirmed repair time",
    ],
  },
};

export const EMPTY_CHALLENGE = {
  title: "",
  industry: "",
  instructions: "",
  expected_output: "",
  criteria: ["", "", ""],
};
