import { expect, test } from "@playwright/test";

test("compara comida y arma un plato de tres", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Comparar" }).click();
  for (const button of (await page.getByRole("button", { name: /^Sumar / }).all()).slice(0, 3)) await button.click();
  await expect(page.getByRole("heading", { name: "Mi plato (3 de 3)" })).toBeVisible();
  await page.screenshot({ path: `/tmp/cmp-${test.info().project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
