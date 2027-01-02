import { expect, test } from "@playwright/test";

test("la casilla de la base de hidromiel despliega cómo se prepara", async ({ page }) => {
  await page.goto("/?item=frost_resistance_mead");
  const slot = page.locator("section.field-block > .field-cost-detail").first();
  await slot.locator("summary").first().click();
  await expect(slot.getByText("Proceso de fabricación")).toBeVisible();
});

test("Mi lista acompaña al catálogo en pantallas anchas", async ({ page }) => {
  await page.goto("/?item=queens_jam");
  await page.getByRole("button", { name: "＋ Agregar a mi lista" }).click();
  const panel = page.getByRole("complementary", { name: "Mi lista" });
  if ((page.viewportSize()?.width ?? 0) >= 1300)
    await expect(panel.getByRole("button", { name: /^Quitar/ })).toBeVisible();
  else await expect(panel).toBeHidden();
});
