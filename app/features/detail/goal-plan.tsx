import { biomes, buildGoalPlan, byId, materials, recipes, sources, stations } from "@/data/catalog";
import { tn } from "@/data/language";
import { useState } from "react";
import { Cost } from "./costs";

export function GoalPlanSection({
  itemId,
  listLevel,
  onAddGoal,
}: {
  itemId: string;
  listLevel?: number;
  onAddGoal: (level: number) => void;
}) {
  const recipe = recipes.find((entry) => entry.itemId === itemId)!;
  const [targetLevel, setTargetLevel] = useState(1);
  const goalPlan = buildGoalPlan(itemId, targetLevel);
  const collectionBiomes = namesForMaterials(goalPlan.materials.map((cost) => cost.materialId));
  const repeats =
    targetLevel === 1 &&
    goalPlan.materials.length === recipe.craft.materials.length &&
    goalPlan.materials.every((cost) =>
      recipe.craft.materials.some(
        (step) => "materialId" in step && step.materialId === cost.materialId && step.amount === cost.amount,
      ),
    );
  const levels = [1, ...recipe.upgrades.map((upgrade) => upgrade.targetLevel)];
  return (
    <details className="field-block field-plan field-disclosure" open>
      <summary>
        Plan de objetivo <span>{repeats ? "Elegí nivel y agregalo" : "Materias primas"}</span>
      </summary>
      {levels.length > 1 && (
        <label className="field-goal-level">
          <span>OBJETIVO</span>
          <select
            aria-label="Nivel objetivo"
            value={targetLevel}
            onChange={(event) => setTargetLevel(Number(event.target.value))}
          >
            {levels.map((level) => (
              <option key={level} value={level}>
                {level === 1
                  ? "Sólo fabricar · Nivel 1"
                  : level === levels.at(-1)
                    ? `Hasta nivel máximo · ${level}`
                    : `Hasta nivel ${level}`}
              </option>
            ))}
          </select>
        </label>
      )}
      <button className="goal-add" onClick={() => onAddGoal(targetLevel)}>
        {listLevel === undefined
          ? "＋ Agregar a mi lista"
          : listLevel === targetLevel
            ? "✓ En mi lista"
            : `Actualizar en mi lista (nivel ${targetLevel})`}
      </button>
      <div className="field-tags" aria-label="Estaciones necesarias">
        {goalPlan.stationIds.map((stationId) => (
          <span key={stationId}>⚒ {tn(byId(stations, stationId)?.name)}</span>
        ))}
      </div>
      <div className="field-tags" aria-label="Biomas de recolección">
        {collectionBiomes.map((biome) => (
          <span key={biome.id}>⌖ {tn(biome.name)}</span>
        ))}
      </div>
      {!repeats &&
        goalPlan.materials.map((cost) => (
          <Cost key={cost.materialId} materialId={cost.materialId} amount={cost.amount} />
        ))}
    </details>
  );
}

function namesForMaterials(materialIds: string[]) {
  const biomeIds = new Set<string>();
  materialIds.forEach((materialId) =>
    byId(materials, materialId)?.sourceIds.forEach((sourceId) =>
      byId(sources, sourceId)?.biomeIds.forEach((biomeId) => biomeIds.add(biomeId)),
    ),
  );
  return biomes.filter((biome) => biomeIds.has(biome.id));
}
