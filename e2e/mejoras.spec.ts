import { expect, test } from "@playwright/test";

test("exporta e importa la lista y recuerda una ficha confirmada", async ({ page }) => {
  await page.goto("/?item=queens_jam");
  await page.getByRole("button", { name: "＋ Agregar a mi lista" }).click();
  await page.getByRole("tab", { name: "Mi lista" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Exportar lista" }).click(),
  ]);
  const file = await download.path();
  await page.getByRole("button", { name: /^Quitar/ }).click();
  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(page.getByRole("button", { name: /^Quitar/ })).toBeVisible();

  await page.goto("/?item=nord_sword");
  await page.getByRole("button", { name: "Ya lo confirmé" }).click();
  await page.reload();
  await expect(page.getByText("✓ Confirmado por vos en el juego")).toBeVisible();
});
