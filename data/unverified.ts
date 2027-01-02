import checked from "./wiki-checked.json" with { type: "json" };
import { tn } from "./language.ts";
import { items, materials, recipes, sources } from "./catalog.ts";

/** Motivos por los que conviene contrastar una ficha en el juego. */
export function unverifiedReasons(itemId: string): string[] {
  const item = items.find((entry) => entry.id === itemId);
  const recipe = recipes.find((entry) => entry.itemId === itemId);
  if (!item || !recipe) return [];
  const reasons = new Set<string>();
  const inWiki = checked.itemIds.includes(itemId);
  if (item.stageBiomeId === "deep_north" && !inWiki) reasons.add("Contenido 1.0: receta, estación y nivel");
  else if (inWiki && recipe.upgrades.length && !item.name.en.includes("Protector")) reasons.add("Niveles de mejora");
  if (item.description.includes("sin verificar")) reasons.add("Estación y nivel");
  for (const step of [recipe.craft, ...recipe.upgrades]) {
    for (const cost of step.materials) {
      const material = materials.find((entry) => "materialId" in cost && entry.id === cost.materialId);
      if (
        material &&
        sources.some((source) => material.sourceIds.includes(source.id) && /verificar/i.test(source.name.es))
      ) {
        reasons.add(`Origen de ${tn(material.name)}`);
      }
    }
  }
  return [...reasons];
}

export const unverifiedItems = () => items.filter((item) => unverifiedReasons(item.id).length);
