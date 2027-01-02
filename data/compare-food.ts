import { biomes, foodEffects, items } from "./catalog.ts";

export type Priority = "health" | "stamina" | "eitr";
export const reachableBiomes = biomes.filter((biome) => biome.id !== "ocean");

const order = biomes.map((biome) => biome.id);

/** Comidas con valores, disponibles hasta el bioma alcanzado, de mayor a menor según la prioridad. */
export function rankFoods(biomeId: string, priority: Priority) {
  const limit = order.indexOf(biomeId);
  return items
    .flatMap((item) => {
      const effect = foodEffects.find((entry) => entry.itemId === item.id);
      if (item.category !== "Comida" || !effect?.[priority] || order.indexOf(item.stageBiomeId) > limit) return [];
      return [
        {
          item,
          health: effect.health ?? 0,
          stamina: effect.stamina ?? 0,
          eitr: effect.eitr ?? 0,
          minutes: Math.round((effect.durationSeconds ?? 0) / 60),
        },
      ];
    })
    .sort((a, b) => b[priority] - a[priority] || b.health + b.stamina + b.eitr - (a.health + a.stamina + a.eitr));
}

export function plateTotals(plate: ReturnType<typeof rankFoods>) {
  return plate.reduce(
    (total, food) => ({
      health: total.health + food.health,
      stamina: total.stamina + food.stamina,
      eitr: total.eitr + food.eitr,
    }),
    { health: 0, stamina: 0, eitr: 0 },
  );
}
