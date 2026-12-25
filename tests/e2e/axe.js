import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";

export async function expectAccessible(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
}
