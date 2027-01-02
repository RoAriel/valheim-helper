// Genera data/forge-idols.json desde el snapshot de Jötunn (pnpm data:snapshot).
import { readFile, writeFile } from "node:fs/promises";
import { normalizedItemName } from "../data/external-catalog.ts";

const read = async (path: string) => JSON.parse(await readFile(path, "utf8"));
const snapshot = await read(".cache/valheim-helper/latest-jotunn-catalog.json");
const items = await read("data/items.json");
const idolByName = new Map<string, string>();
for (const entry of snapshot.entries) {
  for (const level of entry.levels) {
    for (const cost of level.materials) {
      if (cost.nameEn.endsWith(" Idol")) idolByName.set(normalizedItemName(entry.itemNameEn), cost.nameEn);
    }
  }
}
// Las piezas Protector figuran en Jötunn solo como molde; ídolo confirmado en la wiki.
for (const name of ["Helmet", "Breastplate", "Trousers"])
  idolByName.set(normalizedItemName(`${name} of the Protector`), "Bloodgold Protection Idol");
const byItemId = Object.fromEntries(
  items.flatMap((item: { id: string; name: { en: string } }) => {
    const idol = idolByName.get(normalizedItemName(item.name.en));
    return idol ? [[item.id, idol]] : [];
  }),
);
const source = snapshot.entries.length ? "Jötunn (recipe-list)" : "";
await writeFile("data/forge-idols.json", `${JSON.stringify({ source, gameVersion: "1.0.7", byItemId }, null, 2)}\n`);
console.log(`${Object.keys(byItemId).length} objetos con ídolo`);
