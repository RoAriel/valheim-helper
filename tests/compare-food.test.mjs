import assert from "node:assert/strict";
import test from "node:test";

test("ordena por prioridad, respeta el bioma alcanzado y suma el plato", async () => {
  const { plateTotals, rankFoods } = await import("../data/compare-food.ts");
  const ranked = rankFoods("mistlands", "eitr");
  assert.equal(ranked[0].item.id, rankFoods("mistlands", "eitr")[0].item.id);
  assert.ok(ranked.every((food, index) => index === 0 || ranked[index - 1].eitr >= food.eitr));
  assert.ok(ranked.every((food) => !["ashlands", "deep_north"].includes(food.item.stageBiomeId)));
  assert.equal(rankFoods("meadows", "eitr").length, 0);
  assert.equal(plateTotals(ranked.slice(0, 2)).eitr, ranked[0].eitr + ranked[1].eitr);
});
