import { byId, items, recipes, stationExtensions, stations } from "@/data/catalog";
import { altName, tn } from "@/data/language";
import { Ingredient, ingredientKey } from "./costs";

export function StationExtensions({
  itemName,
  extensionGroup,
  onSelectItem,
}: {
  itemName: { es: string; en: string };
  extensionGroup: (typeof stationExtensions)[number];
  onSelectItem: (itemId: string) => void;
}) {
  return (
    <section className="field-block field-station-extensions" aria-label={`Extensiones de ${tn(itemName)}`}>
      <div className="field-block-title">
        <h3>Mejoras de estación</h3>
        <span>Nivel máximo {extensionGroup.maxLevel}</span>
      </div>
      <p>Cada extensión distinta cercana aumenta un nivel. El orden muestra la progresión habitual.</p>
      {extensionGroup.extensions.map((extension, index) => {
        const extensionItem = byId(items, extension.itemId)!;
        const extensionRecipe = recipes.find((entry) => entry.itemId === extension.itemId)!;
        return (
          <details key={extension.itemId} className="field-extension-detail">
            <summary>
              <b>Nivel {index + 2}</b>
              <span aria-hidden="true">{extensionItem.icon}</span>
              <span>
                <strong>{tn(extensionItem.name)}</strong>
                <small>{altName(extensionItem.name)}</small>
              </span>
            </summary>
            <div className="field-extension-materials">
              <p>Construcción · {tn(byId(stations, extensionRecipe.stationId)?.name)}</p>
              {extensionRecipe.craft.materials.map((cost) => (
                <Ingredient key={ingredientKey(cost)} cost={cost} onSelectItem={onSelectItem} />
              ))}
              <button className="field-related-link" onClick={() => onSelectItem(extension.itemId)}>
                Ver ficha de {tn(extensionItem.name)} →
              </button>
            </div>
          </details>
        );
      })}
    </section>
  );
}
