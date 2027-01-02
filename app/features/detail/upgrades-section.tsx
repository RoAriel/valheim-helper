import { buildUpgradeCostSummaries, recipes } from "@/data/catalog";
import { Ingredient, ingredientKey } from "./costs";
import { StationLevelRequirement } from "./station-requirement";

export function UpgradesSection({
  recipe,
  onSelectItem,
}: {
  recipe: (typeof recipes)[number];
  onSelectItem: (itemId: string) => void;
}) {
  const upgradeCosts = buildUpgradeCostSummaries(recipe);
  return (
    <details className="field-block field-disclosure">
      <summary>
        Mejoras disponibles <span>{recipe.upgrades.length} niveles</span>
      </summary>
      <section
        className="field-upgrade-total"
        aria-label={`Costo total desde nivel 1 hasta nivel ${upgradeCosts.at(-1)?.targetLevel}`}
      >
        <div>
          <p>Costo total acumulado</p>
          <strong>Nivel 1 → Nivel {upgradeCosts.at(-1)?.targetLevel}</strong>
        </div>
        {upgradeCosts.at(-1)?.cumulative.map((cost) => (
          <Ingredient key={`maximum-${ingredientKey(cost)}`} cost={cost} onSelectItem={onSelectItem} />
        ))}
      </section>
      {upgradeCosts.map((upgrade) => (
        <section className="field-upgrade" key={upgrade.targetLevel}>
          <h4>Mejora a nivel {upgrade.targetLevel}</h4>
          <StationLevelRequirement
            stationId={recipe.stationId}
            stationLevel={recipe.upgrades.find((entry) => entry.targetLevel === upgrade.targetLevel)?.stationLevel ?? 1}
          />
          <p>Costo de este nivel</p>
          {upgrade.step.map((cost) => (
            <Ingredient key={`step-${ingredientKey(cost)}`} cost={cost} onSelectItem={onSelectItem} />
          ))}
        </section>
      ))}
    </details>
  );
}
