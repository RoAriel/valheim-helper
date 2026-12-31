import { expect, test } from "@playwright/test";

test("cambia los nombres a inglés y lo recuerda", async ({ page }) => {
  await page.goto("/?item=queens_jam");
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Queen's jam" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Queen's jam" })).toBeVisible();
  await page.screenshot({ path: `/tmp/lang-${test.info().project.name}.png` });
});
