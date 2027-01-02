import { tn } from "./language.ts";
import { buildGoalPlan, biomes, items, materials, recipes, sources } from "./catalog.ts";

export type Goal = { itemId: string; level: number; times: number };
export type GoalList = { goals: Goal[]; owned: Record<string, number> };

export const emptyList: GoalList = { goals: [], owned: {} };

const count = (value: unknown, min: number) =>
  Number.isFinite(value) ? Math.min(9999, Math.max(min, Math.floor(value as number))) : min;
const maxLevel = (itemId: string) =>
  recipes.find((recipe) => recipe.itemId === itemId)?.upgrades.at(-1)?.targetLevel ?? 1;

/** Descarta datos guardados que ya no existen en el catálogo. */
export function sanitizeList(value: unknown): GoalList {
  const data = (value ?? {}) as Partial<GoalList>;
  const goals = (Array.isArray(data.goals) ? data.goals : [])
    .filter((goal) => goal && items.some((item) => item.id === goal.itemId))
    .map((goal) => ({
      itemId: goal.itemId,
      level: Math.min(count(goal.level, 1), maxLevel(goal.itemId)),
      times: count(goal.times, 1),
    }));
  const owned = Object.fromEntries(
    Object.entries(data.owned ?? {})
      .filter(([id]) => materials.some((material) => material.id === id))
      .map(([id, amount]) => [id, count(amount, 0)]),
  );
  return { goals, owned };
}

export function addGoal(list: GoalList, itemId: string, level: number): GoalList {
  const exists = list.goals.some((goal) => goal.itemId === itemId);
  const goals = exists
    ? list.goals.map((goal) => (goal.itemId === itemId ? { ...goal, level } : goal))
    : [...list.goals, { itemId, level, times: 1 }];
  return { ...list, goals };
}

export function summarizeList({ goals, owned }: GoalList) {
  const totals = new Map<string, number>();
  const stations = new Map<string, number>();
  const need = (stationId: string, level: number) =>
    stations.set(stationId, Math.max(level, stations.get(stationId) ?? 1));
  for (const goal of goals) {
    const plan = buildGoalPlan(goal.itemId, goal.level);
    for (const cost of plan.materials)
      totals.set(cost.materialId, (totals.get(cost.materialId) ?? 0) + cost.amount * goal.times);
    plan.stationIds.forEach((id) => need(id, 1));
    const recipe = recipes.find((entry) => entry.itemId === goal.itemId)!;
    [recipe.craft, ...recipe.upgrades.filter((step) => step.targetLevel <= goal.level)].forEach((step) =>
      need(recipe.stationId, step.stationLevel),
    );
  }
  const rows = Array.from(totals, ([materialId, amount]) => {
    const material = materials.find((entry) => entry.id === materialId)!;
    const from = sources.filter((source) => material.sourceIds.includes(source.id));
    const have = owned[materialId] ?? 0;
    const biome = biomes.find((entry) => from.some((source) => source.biomeIds.includes(entry.id)));
    return {
      materialId,
      material,
      amount,
      have,
      missing: Math.max(0, amount - have),
      from,
      biome: tn(biome?.name) ?? "Otros",
    };
  }).sort(
    (a, b) =>
      Number(a.missing === 0) - Number(b.missing === 0) || tn(a.material.name).localeCompare(tn(b.material.name), "es"),
  );
  const biomeNames = biomes
    .filter((biome) =>
      rows.some((row) => row.missing > 0 && row.from.some((source) => source.biomeIds.includes(biome.id))),
    )
    .map((biome) => tn(biome.name));
  // Ruta de recolección: cada material en el primer bioma donde aparece, en orden de progresión.
  const route = [...biomes.map((biome) => tn(biome.name)), "Otros"]
    .map((name) => ({ name, rows: rows.filter((row) => row.biome === name) }))
    .filter((group) => group.rows.length);
  return { rows, route, stations: Array.from(stations, ([id, level]) => ({ id, level })), biomeNames };
}
