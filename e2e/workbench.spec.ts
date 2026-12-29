import { expect, test } from "@playwright/test";

test("el catálogo se adapta a los tamaños de referencia", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "¿Qué querés preparar?" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: /Detalle de/ })).toBeVisible();
  await expect(page.locator(".field-item-list > button").first()).toBeVisible();
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", await page.evaluate(() => window.innerWidth));

  if (testInfo.project.name === "mobile-390") {
    await expect(page.locator(".field-biome-list")).toBeVisible();
    await expect(page.getByRole("button", { name: "Praderas", exact: true })).toBeVisible();
    await expect(page.locator(".field-biome-list")).toHaveCSS("overflow-x", "auto");
  }

  if (testInfo.project.name === "wide-2560") {
    await expect(page.locator(".field-item-list")).toHaveCSS("grid-template-columns", /.+ .+/);
  }

  await page.screenshot({ path: testInfo.outputPath(`${testInfo.project.name}.png`) });
});

test("la búsqueda, filtros y estado vacío mantienen un detalle coherente", async ({ page }, testInfo) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });

  await search.fill("Nidhogg");
  const nidhogg = page.locator(".field-item-list > button").filter({ hasText: "Nidhogg" }).first();
  await expect(nidhogg).toBeVisible();
  await nidhogg.click();
  await expect(page.locator(".field-detail h2")).toContainText("Nidhogg");
  if (testInfo.project.name === "mobile-390") {
    await expect(page.locator(".field-detail")).toBeInViewport();
    await page.getByRole("button", { name: "Volver a resultados" }).click();
    await expect(page.locator(".field-catalog")).toBeInViewport();
  }

  await search.fill("objeto inexistente");
  await expect(page.getByText("No hay objetos que coincidan con estos filtros.")).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Sin objeto seleccionado" })).toBeVisible();

  await page.getByRole("button", { name: "Limpiar filtros" }).last().click();
  await expect(search).toHaveValue("");
  await expect(page.getByText("443 objetos")).toBeVisible();

  await page.getByRole("button", { name: "Comida", exact: true }).click();
  await expect(page.getByRole("group", { name: "Filtrar Comida" })).toBeVisible();
  await expect(page.getByRole("combobox")).toBeVisible();

  await page.getByRole("button", { name: "Construcción", exact: true }).click();
  await page.getByRole("button", { name: "Estaciones y proceso", exact: true }).click();
  await expect(page.locator(".field-item-list")).toContainText("Banco de trabajo");
  await expect(page.locator(".field-item-list")).toContainText("Hervidor de hidromiel");
  await expect(page.locator(".field-item-list")).not.toContainText("Cama de dragón");
});

test("conserva la navegación en la URL y permite quitar filtros individualmente", async ({ page }) => {
  await page.goto("/?biome=mountains&category=Armas&subcategory=clubs&item=frostner");
  await expect(page.locator(".field-detail h2")).toContainText("Frostner");
  await expect(page.locator(".field-biome-list button").filter({ hasText: "Montañas" })).toHaveAttribute("aria-pressed", "true");
  const activeFilters = page.getByLabel("Filtros activos");
  await expect(activeFilters).toContainText("Montañas");
  await expect(activeFilters).toContainText("Armas");
  await expect(activeFilters).toContainText("Mazas y martillos");

  await page.reload();
  await expect(page.locator(".field-detail h2")).toContainText("Frostner");
  await activeFilters.getByRole("button", { name: /Mazas y martillos/ }).click();
  await expect(page).not.toHaveURL(/subcategory=/);

  await page.getByRole("button", { name: "Comida", exact: true }).click();
  await expect(page).toHaveURL(/category=Comida/);
  await page.goBack();
  await expect(page.getByRole("button", { name: "Armas", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("la búsqueda se puede borrar desde el propio campo", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });
  await search.fill("Frostner");
  await expect(page).toHaveURL(/q=Frostner/);
  await page.getByRole("button", { name: "Borrar búsqueda" }).click();
  await expect(search).toHaveValue("");
  await expect(page).not.toHaveURL(/q=/);
  await expect(page.getByRole("button", { name: "Borrar búsqueda" })).toBeHidden();
});

test("Escape limpia primero la búsqueda y luego los filtros", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Armas", exact: true }).click();
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });
  await search.fill("Frostner");

  await page.keyboard.press("Escape");
  await expect(search).toHaveValue("");
  await expect(page.getByRole("button", { name: "Armas", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Todos", exact: true }).last()).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Filtros activos")).toBeEmpty();
});

test("la ficha expone lotes, propiedades, acumulados y procedencia", async ({ page }, testInfo) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });

  await search.fill("Flecha de fuego");
  await page.locator(".field-item-list > button").first().click();
  await expect(page.getByText("Produce").locator("..")).toContainText("×20");

  await search.fill("Áspic de seeker");
  await page.locator(".field-item-list > button").first().click();
  const properties = page.getByRole("region", { name: "Propiedades del consumible" });
  await expect(properties).toContainText("Salud");
  await expect(properties).toContainText("Eitr");
  await expect(properties).toContainText("85");
  await expect(properties).toContainText("25 min");
  await page.screenshot({ path: testInfo.outputPath(`${testInfo.project.name}-propiedades.png`) });

  await search.fill("Hacha de sílex");
  await page.locator(".field-item-list > button").first().click();
  const goal = page.locator("details.field-plan");
  await goal.getByRole("combobox", { name: "Nivel objetivo" }).selectOption("4");
  await expect(goal).toContainText("×24");
  await page.getByText("Mejoras disponibles").click();
  const maximumCost = page.getByRole("region", { name: "Costo total desde nivel 1 hasta nivel 4" });
  await expect(maximumCost).toContainText("Costo total acumulado");
  await expect(maximumCost).toContainText("Nivel 1 → Nivel 4");
  await expect(maximumCost).toContainText("×24");

  const wood = page.locator(".field-cost-detail").filter({ hasText: "Madera" }).first();
  await wood.locator("summary").click();
  await expect(wood).toContainText("Wood");
  await expect(wood).toContainText("Ramas y árboles");
  await expect(wood).toContainText("Praderas");

  await search.fill("Maza de bronce");
  await page.locator(".field-item-list > button").first().click();
  const bronze = page.locator(".field-cost-detail").filter({ hasText: "Bronce" }).first();
  await bronze.locator(":scope > summary").click();
  const process = bronze.getByRole("region", { name: "Proceso de Bronce" });
  await expect(process).toContainText("Forja · produce ×1 por lote");
  await expect(process).toContainText("Cobre");
  await expect(process).toContainText("Estaño");
  await page.screenshot({ path: testInfo.outputPath(`${testInfo.project.name}-mejoras-procedencia.png`) });
});

test("muestra extensiones y requisitos de nivel de las estaciones", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });
  await search.fill("Banco de trabajo");
  await page.locator(".field-item-list > button").first().click();
  const extensions = page.getByRole("region", { name: "Extensiones de Banco de trabajo" });
  await expect(extensions).toContainText("Nivel máximo 5");
  await expect(extensions).toContainText("Estantería de herramientas");
  await extensions.getByText("Estantería de herramientas", { exact: true }).click();
  const toolShelf = extensions.locator(".field-extension-detail").filter({ hasText: "Estantería de herramientas" });
  await expect(toolShelf).toContainText("Madera fina");
  await expect(toolShelf).toContainText("×10");
  await expect(toolShelf).toContainText("Hierro");
  await expect(toolShelf).toContainText("×4");
  await expect(toolShelf).toContainText("Obsidiana");

  await search.fill("Hacha de sílex");
  await page.locator(".field-item-list > button").first().click();
  await page.getByText("Mejoras disponibles").click();
  await expect(page.getByText("Requiere Banco de trabajo nivel 4")).toBeVisible();
});

test("muestra y expande los objetos base de una variante", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });
  await search.fill("Colmillo de sangre");
  await page.locator(".field-item-list > button").first().click();

  const baseItem = page.locator(".field-cost").filter({ hasText: "Colmillo de ceniza" }).first();
  await expect(baseItem).toContainText("objeto base");
  await expect(baseItem).toContainText("×1");

  const plan = page.locator("details.field-plan");
  await expect(plan).toHaveAttribute("open", "");
  await expect(plan).toContainText("Madera de ceniza");
  await expect(plan).toContainText("Piedra de sangre");
  await expect(plan).not.toContainText("Colmillo de ceniza");

  await baseItem.click();
  await page.getByRole("button", { name: "Ver ficha de Colmillo de ceniza" }).click();
  await expect(page.locator(".field-detail h2")).toContainText("Colmillo de ceniza");
  await expect(search).toHaveValue("");
  await expect(page).toHaveURL(/item=ash_fang/);
});

test("las extensiones enlazan con su propia ficha", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Buscar por objeto o nombre en inglés" });
  await search.fill("Banco de trabajo");
  await page.locator(".field-item-list > button").first().click();
  const extension = page.locator(".field-extension-detail").filter({ hasText: "Estantería de herramientas" });
  await extension.locator(":scope > summary").click();
  await extension.getByRole("button", { name: "Ver ficha de Estantería de herramientas" }).click();
  await expect(page.locator(".field-detail h2")).toContainText("Estantería de herramientas");
  await expect(search).toHaveValue("");
});

test("las tarjetas de comida muestran propiedades comparables", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Comida", exact: true }).click();
  const seekerAspic = page.locator(".field-item-list > button").filter({ hasText: "Áspic de seeker" });
  await expect(seekerAspic).toContainText("Salud 12");
  await expect(seekerAspic).toContainText("Aguante 13");
  await expect(seekerAspic).toContainText("Eitr 85");
  await expect(seekerAspic).toContainText("25 min");
});

test("el chequeo informa novedades sin modificar el catálogo", async ({ page }) => {
  await page.route("**/api/update-status", async (route) => route.fulfill({
    contentType: "application/json",
    body: JSON.stringify({
      checkedAt: "2026-08-12T17:00:00.000Z",
      current: { appVersion: "1.0.1", catalogVersion: "0.1.20", gameVersion: "0.221.12", dataUpdatedAt: "2026-08-07" },
      latest: { appVersion: "1.0.2", catalogVersion: "0.1.21", stableGameVersion: "0.222.1", jotunnGameVersion: "0.222.1" },
      updates: { app: true, catalog: true, gameData: true },
      status: "review-recommended",
      recommendation: "Hay novedades respecto de esta instalación. Actualizá el repositorio o revisá las fuentes antes de regenerar la información base.",
      sources: [
        { id: "valheim_official", label: "Noticias oficiales de Valheim en Steam", url: "https://store.steampowered.com/news/app/892970", status: "available", version: "0.222.1", detail: "Última versión estable anunciada: 0.222.1" },
        { id: "jotunn_recipes", label: "Inventario de recetas de Jötunn", url: "https://valheim-modding.github.io/Jotunn/data/objects/recipe-list.html", status: "available", version: "0.222.1", detail: "Volcado generado para Valheim 0.222.1" },
        { id: "github_catalog", label: "Catálogo publicado en GitHub", url: "https://github.com/RoAriel/valheim-helper", status: "available", version: "0.1.21", detail: "App 1.0.2 · catálogo 0.1.21 · Valheim 0.222.1" },
      ],
    }),
  }));
  await page.goto("/");
  await page.getByRole("tab", { name: /Mantenimiento/ }).click();
  const updateButton = page.getByRole("button", { name: "Comprobar ahora" });
  await updateButton.click();
  const panel = page.getByRole("dialog", { name: "Actualizaciones" });
  await expect(panel).toBeVisible();
  await expect(page.getByRole("button", { name: "Cerrar estado de actualizaciones" })).toBeFocused();
  await expect(panel).toContainText("Revisión recomendada");
  await expect(panel).toContainText("Estable detectada: 0.222.1");
  await expect(panel).toContainText("no cambia los datos instalados");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(updateButton).toBeFocused();
});

test("las pestañas responden a teclado y exponen sus paneles", async ({ page }) => {
  await page.goto("/");
  const catalogTab = page.getByRole("tab", { name: "Catálogo" });
  const maintenanceTab = page.getByRole("tab", { name: /Mantenimiento/ });
  await catalogTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Mi lista" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(maintenanceTab).toBeFocused();
  await expect(maintenanceTab).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: /Mantenimiento/ })).toBeVisible();
  await page.keyboard.press("Home");
  await expect(catalogTab).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Catálogo" })).toBeVisible();
});

test("la revisión de datos separa candidatos pendientes del catálogo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: /Mantenimiento/ }).click();
  await page.getByRole("button", { name: "Abrir revisión de datos" }).click();
  await expect(page.getByRole("heading", { name: "Objetos pendientes" })).toBeVisible();
  await expect(page.getByText("Vista de solo lectura")).toBeVisible();
  await expect(page.getByText("180", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: "Funcionales", exact: true }).click();
  await page.getByLabel("Mostrar aprobados, rechazados, conocidos y excluidos").check();
  await page.getByLabel("Familia").selectOption("consumable");
  await expect(page.locator(".field-candidate").first()).toBeVisible();
  await expect(page.locator(".field-candidate-grid")).toContainText("Consumibles");

  const search = page.getByRole("textbox", { name: "Buscar candidatos" });
  await search.fill("Recipe_Feaster");
  await expect(page.getByRole("heading", { name: "Serving Tray" })).toBeVisible();

  await page.getByRole("button", { name: "Volver a Mantenimiento" }).click();
  await expect(page.getByRole("heading", { name: "Mantenimiento", exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Catálogo" }).click();
  await expect(page.getByRole("heading", { name: "¿Qué querés preparar?" })).toBeVisible();
});
