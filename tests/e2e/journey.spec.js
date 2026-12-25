import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ANSWER = "Dear Mr. Farhan, I am sorry the shoes arrived late.";

async function expectAccessible(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
}

test("an employer publishes, a candidate answers, and the review is kept", async ({ page, browser }) => {
  await page.goto("/");
  await expectAccessible(page);
  await page.getByRole("link", { name: "Create a challenge" }).click();
  await expect(page).toHaveURL("/create");
  await expectAccessible(page);

  await page.goto("/create/late-order-reply");
  await expectAccessible(page);
  await page.getByRole("button", { name: "Preview challenge" }).click();
  await page.getByRole("button", { name: "Publish challenge" }).click();
  await expect(page.getByRole("heading", { name: "Your challenge is published" })).toBeVisible();
  await expectAccessible(page);
  const candidateLink = await page.locator('textarea:text-matches("/c/")').inputValue();
  const employerLink = await page.locator("#employer-link").inputValue();

  await test.step("candidate, in a separate session", async () => {
    const context = await browser.newContext();
    const candidate = await context.newPage();
    await candidate.goto(candidateLink);
    await expect(candidate.getByRole("button", { name: "Check my answer" })).toBeVisible();
    await expectAccessible(candidate);
    await candidate.getByLabel("Name or reference").fill("Test candidate");
    await candidate.locator("#response").fill(ANSWER);
    await candidate.getByRole("button", { name: "Check my answer" }).click();
    await candidate.getByRole("button", { name: "Send my answer" }).dblclick();
    await expect(candidate.getByRole("heading", { name: "Your answer was sent" })).toBeVisible();
    await expectAccessible(candidate);
    await context.close();
  });

  await page.goto(employerLink);
  await expect(page.getByText("Not reviewed yet")).toHaveCount(1); // the double click saved one answer, not two
  await expectAccessible(page);
  await page.getByRole("link", { name: "Test candidate" }).click();
  await expect(page.getByText(ANSWER)).toBeVisible();
  const first = page.getByRole("group").filter({ has: page.getByRole("radio") }).first();
  await first.getByRole("radio", { name: "Partially meets the criterion" }).check();
  await page.getByLabel("Comment on criterion 1").fill("Apologises first.");
  await page.getByRole("button", { name: "Save review" }).click();
  await expect(page.getByText("Review saved.")).toBeVisible();
  await expectAccessible(page);

  await page.reload();
  await expect(first.getByRole("radio", { name: "Partially meets the criterion" })).toBeChecked();
  await expect(page.getByLabel("Comment on criterion 1")).toHaveValue("Apologises first.");

  await test.step("a wrong or missing key is refused", async () => {
    const reviewUrl = page.url();
    for (const link of [employerLink, reviewUrl]) {
      for (const bad of [link.replace(/key=.*/, "key=wrong"), link.replace(/\?key=.*/, "")]) {
        await page.goto(bad);
        await expect(page.getByRole("heading", { name: "This employer link isn't valid" })).toBeVisible();
        await expect(page.getByText(ANSWER)).toHaveCount(0);
      }
    }
    await expectAccessible(page);
  });
});
