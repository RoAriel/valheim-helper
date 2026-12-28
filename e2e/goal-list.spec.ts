import { expect, test } from "@playwright/test";

test("arma la lista, descuenta lo que hay y la conserva al recargar", async ({ page }) => {
  await page.goto("/?item=queens_jam");
  await page.getByRole("button", { name: "＋ Agregar a mi lista" }).click();
  await page.getByRole("tab", { name: "Mi lista" }).click();
  await page.getByLabel(/^Tengo Frambuesa/).fill("3");
  await expect(page.getByText("Faltan 5")).toBeVisible();
  await page.screenshot({ path: `/tmp/list-${test.info().project.name}.png`, fullPage: true });
  await page.reload();
  await page.getByRole("tab", { name: "Mi lista" }).click();
  await expect(page.getByText("Faltan 5")).toBeVisible();
});
