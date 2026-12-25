import { expect, test } from "@playwright/test";

const LINK = "/c/00000000-0000-4000-8000-000000000000";

test("a page that needs the database fails quickly with a plain message", async ({ page }) => {
  await page.goto(LINK);
  await expect(page.getByRole("heading", { name: "This page couldn't load" })).toBeVisible({ timeout: 6000 });
  await expect(page.getByText("Our database may be unavailable.")).toBeVisible();

  const refetch = page.waitForRequest((r) => r.url().includes(LINK));
  await page.getByRole("button", { name: "Try again" }).click();
  await refetch;
});

test("a failed publish keeps the employer's work", async ({ page }) => {
  await page.goto("/create/late-order-reply");
  await page.locator("#title").fill("My own title");
  await page.getByRole("button", { name: "Preview challenge" }).click();
  await page.getByRole("button", { name: "Publish challenge" }).click();
  await expect(page.getByText("nothing was saved")).toBeVisible();
  await page.getByRole("button", { name: "Back to editing" }).click();
  await expect(page.locator("#title")).toHaveValue("My own title");
});
