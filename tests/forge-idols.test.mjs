import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("cada ídolo apunta a un objeto existente y tiene nombre traducido", async () => {
  const { forgeIdol } = await import("../data/forge-idols.ts");
  const read = async (name) => JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url)));
  const ids = new Set((await read("items")).map((item) => item.id));
  for (const id of Object.keys((await read("forge-idols")).byItemId)) {
    assert.ok(ids.has(id), id);
    assert.match(forgeIdol(id).nameEs, /^Ídolo de (batalla|protección) de /);
  }
});
