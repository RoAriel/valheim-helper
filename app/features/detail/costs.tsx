import { biomes, byId, items, materialRecipes, materials, recipes, sources, stations } from "@/data/catalog";
import { altName, tn } from "@/data/language";

type IngredientCost = { materialId: string; amount: number } | { itemId: string; amount: number };

export function ingredientKey(cost: IngredientCost) {
  return "materialId" in cost ? `material-${cost.materialId}` : `item-${cost.itemId}`;
}

export function Cost({ materialId, amount }: { materialId: string; amount: number }) {
  const material = byId(materials, materialId)!;
  const materialSources = material.sourceIds
    .map((sourceId) => byId(sources, sourceId))
    .filter((source) => source !== undefined);
  const process = materialRecipes.find((entry) => entry.materialId === materialId);
  const batches = process ? Math.ceil(amount / process.outputAmount) : 0;
  return (
    <details className="field-cost-detail">
      <summary className="field-cost">
        <span aria-hidden="true">{material.icon}</span>
        <span>
          <strong>{tn(material.name)}</strong>
          <small>{altName(material.name)}</small>
        </span>
        <b>×{amount}</b>
      </summary>
      <div className="field-source-list">
        {process && (
          <section className="field-material-process" aria-label={`Proceso de ${tn(material.name)}`}>
            <div>
              <strong>Proceso de fabricación</strong>
              <small>
                {tn(byId(stations, process.stationId)?.name)} · produce ×{process.outputAmount} por lote
              </small>
              <span>
                {batches} {batches === 1 ? "lote necesario" : "lotes necesarios"}
              </span>
            </div>
            <p>Para producir ×{amount}</p>
            {process.materials.map((cost) => (
              <Cost
                key={`${materialId}-${cost.materialId}`}
                materialId={cost.materialId}
                amount={cost.amount * batches}
              />
            ))}
          </section>
        )}
        {materialSources.map((source) => (
          <div key={source.id}>
            <strong>{source.name.es}</strong>
            <small>{source.name.en}</small>
            <span>
              {source.biomeIds
                .map((biomeId) => byId(biomes, biomeId)?.name.es)
                .filter(Boolean)
                .join(" · ")}
            </span>
            {source.requirement && <em>Requisito: {source.requirement}</em>}
          </div>
        ))}
      </div>
    </details>
  );
}

export function Ingredient({ cost, onSelectItem }: { cost: IngredientCost; onSelectItem: (itemId: string) => void }) {
  if ("materialId" in cost) return <Cost materialId={cost.materialId} amount={cost.amount} />;
  const item = byId(items, cost.itemId)!;
  const recipe = recipes.find((entry) => entry.itemId === cost.itemId)!;
  return (
    <details className="field-cost-detail">
      <summary className="field-cost">
        <span aria-hidden="true">{item.icon}</span>
        <span>
          <strong>{tn(item.name)}</strong>
          <small>{altName(item.name)} · objeto base</small>
        </span>
        <b>×{cost.amount}</b>
      </summary>
      <div className="field-source-list">
        <div>
          <strong>Fabricación previa</strong>
          <small>{tn(byId(stations, recipe.stationId)?.name)}</small>
          <span>Se expande automáticamente en el Plan de objetivo.</span>
          <button className="field-related-link" onClick={() => onSelectItem(item.id)}>
            Ver ficha de {tn(item.name)} →
          </button>
        </div>
      </div>
    </details>
  );
}
