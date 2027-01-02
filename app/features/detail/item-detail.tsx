import { biomes, byId, foodEffects, items, recipes, stationExtensions, stations } from "@/data/catalog";
import { altName, tn } from "@/data/language";
import { forgeIdol } from "@/data/forge-idols";
import { type CSSProperties, type Ref } from "react";
import { Ingredient, ingredientKey } from "./costs";
import { StationLevelRequirement } from "./station-requirement";
import { GoalPlanSection } from "./goal-plan";
import { FoodProperties } from "./food-properties";
import { ForgeSection } from "./forge-section";
import { StationExtensions } from "./station-extensions";
import { UpgradesSection } from "./upgrades-section";
import { UnverifiedNotice } from "../verify/unverified";

export function ItemDetail({
  itemId,
  detailRef,
  onBackToResults,
  onSelectItem,
  listLevel,
  onAddGoal,
}: {
  listLevel?: number;
  onAddGoal: (level: number) => void;
  itemId: string;
  detailRef: Ref<HTMLElement>;
  onBackToResults: () => void;
  onSelectItem: (itemId: string) => void;
}) {
  const selected = byId(items, itemId)!;
  const selectedBiome = byId(biomes, selected.stageBiomeId)!;
  const theme = {
    "--biome-accent": selectedBiome.theme.accent,
    "--biome-surface": selectedBiome.theme.surface,
  } as CSSProperties;
  const recipe = recipes.find((entry) => entry.itemId === selected.id)!;
  const foodEffect = foodEffects.find((effect) => effect.itemId === selected.id);
  const idol = forgeIdol(selected.id);
  const extensionGroup = stationExtensions.find((group) => group.stationItemId === selected.id);

  return (
    <aside
      ref={detailRef}
      data-biome={selected.stageBiomeId}
      className="field-detail"
      style={theme}
      aria-label={`Detalle de ${tn(selected.name)}`}
    >
      <button className="field-back-results" onClick={onBackToResults}>
        ← Volver a resultados
      </button>
      <header>
        <span className="field-detail-icon" aria-hidden="true">
          {selected.icon}
        </span>
        <div>
          <p className="eyebrow">
            {selected.category} · {selectedBiome.theme.symbol} {tn(selectedBiome.name)}
          </p>
          <h2>{tn(selected.name)}</h2>
          <small>{altName(selected.name)}</small>
          <p>{selected.description}</p>
        </div>
      </header>
      {foodEffect && <FoodProperties foodEffect={foodEffect} />}
      <GoalPlanSection key={selected.id} itemId={selected.id} listLevel={listLevel} onAddGoal={onAddGoal} />
      <section className="field-block">
        <div className="field-block-title">
          <h3>Fabricación</h3>
          <span>{tn(byId(stations, recipe.stationId)?.name)}</span>
        </div>
        <StationLevelRequirement stationId={recipe.stationId} stationLevel={recipe.craft.stationLevel} />
        {(recipe.outputAmount ?? 1) > 1 && (
          <p className="field-output">
            Produce <strong>×{recipe.outputAmount}</strong>
          </p>
        )}
        {recipe.craft.materials.map((cost) => (
          <Ingredient key={ingredientKey(cost)} cost={cost} onSelectItem={onSelectItem} />
        ))}
      </section>
      <UnverifiedNotice itemId={selected.id} />
      {idol && <ForgeSection idol={idol} />}
      {extensionGroup && (
        <StationExtensions itemName={selected.name} extensionGroup={extensionGroup} onSelectItem={onSelectItem} />
      )}
      {recipe.upgrades.length > 0 && <UpgradesSection recipe={recipe} onSelectItem={onSelectItem} />}
    </aside>
  );
}
