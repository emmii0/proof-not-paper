import { expect, test } from "@playwright/test";
import { expectAccessible } from "./axe";

// Also runs against the server whose database is unreachable: the demo must work there too.
test("a visitor can explore a review without saving anything", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore the demo" }).click();
  await expect(page).toHaveURL("/demo");
  await expect(page.getByRole("heading", { name: "3 answers" })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Sample data");
  await expectAccessible(page);

  await page.getByRole("link", { name: "Bilal K." }).click();
  await expect(page.getByRole("heading", { name: "Review: Bilal K." })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Sample data");
  await expectAccessible(page);
  const partial = page.getByRole("radio", { name: "Partially meets the criterion" }).first();
  await expect(partial).not.toBeChecked();
  await partial.check();
  await page.getByRole("button", { name: "Save review" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved in this demo only. It clears when you leave this page.");

  await page.reload();
  await expect(partial).not.toBeChecked();
});

test("an already reviewed answer opens with its review", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("link", { name: "Ayesha R." }).click();
  await expect(page.getByRole("radio", { name: "Meets the criterion", exact: true }).first()).toBeChecked();
  await expect(page.getByLabel("Comment on criterion 1")).not.toHaveValue("");
});

test("the demo fits a 320px screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/demo", "/demo/s/bilal"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test("an unknown demo answer shows the not-found page", async ({ page }) => {
  expect((await page.goto("/demo/s/nobody")).status()).toBe(404);
});
