import assert from "node:assert/strict";
import test from "node:test";

test("suma materiales, descuenta lo que hay y limpia datos inválidos", async () => {
  const { addGoal, emptyList, sanitizeList, summarizeList } = await import("../data/goal-list.ts");
  let list = addGoal(addGoal(emptyList, "queens_jam", 1), "queens_jam", 1);
  assert.equal(list.goals.length, 1);
  list = { goals: [{ ...list.goals[0], times: 2 }], owned: { raspberries: 10 } };
  const row = summarizeList(list).rows.find((entry) => entry.materialId === "raspberries");
  assert.deepEqual([row.amount, row.missing], [16, 6]);
  assert.deepEqual(sanitizeList({ goals: [{ itemId: "no_existe" }], owned: { nada: 3 } }), emptyList);
});
