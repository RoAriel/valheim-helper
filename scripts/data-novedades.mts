// Muestra qué cambió en Jötunn desde la última revisión. Con --aceptar guarda el estado actual.
import { readFile, writeFile } from "node:fs/promises";
import { buildExternalSnapshot, JOTUNN_PIECE_URL, JOTUNN_RECIPE_URL } from "../data/external-catalog.ts";

const BASELINE = "data/jotunn-baseline.json";

async function page(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Jötunn respondió HTTP ${response.status}`);
  return response.text();
}

const snapshot = buildExternalSnapshot(await page(JOTUNN_RECIPE_URL), await page(JOTUNN_PIECE_URL));
const current: Record<string, string> = {};
for (const entry of snapshot.entries) {
  const key = `${entry.sourceKind === "piece" ? "Pieza" : "Receta"}: ${entry.itemNameEn}`;
  const signature = entry.levels
    .map((level) =>
      level.materials
        .map((cost) => `${cost.amount} ${cost.nameEn}`)
        .sort()
        .join(", "),
    )
    .join(" / ");
  current[key] = [current[key], signature].filter(Boolean).join(" | ");
}

const version = snapshot.source.gameVersion ?? "sin versión";
const previous = await readFile(BASELINE, "utf8")
  .then(JSON.parse)
  .catch(() => null);
if (previous) {
  const added = Object.keys(current).filter((key) => !(key in previous.entries));
  const changed = Object.keys(current).filter(
    (key) => key in previous.entries && previous.entries[key] !== current[key],
  );
  const removed = Object.keys(previous.entries).filter((key) => !(key in current));
  console.log(
    `Jötunn ${previous.gameVersion} → ${version}: ${added.length} nuevas, ${changed.length} cambiadas, ${removed.length} quitadas.`,
  );
  for (const key of added) console.log(`+ ${key} (${current[key]})`);
  for (const key of changed) console.log(`~ ${key}\n    antes: ${previous.entries[key]}\n    ahora: ${current[key]}`);
  for (const key of removed) console.log(`- ${key}`);
}
if (!previous || process.argv.includes("--aceptar")) {
  await writeFile(BASELINE, `${JSON.stringify({ gameVersion: version, entries: current }, null, 1)}\n`);
  console.log(`Base guardada (${version}).`);
}
