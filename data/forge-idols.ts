import data from "./forge-idols.json" with { type: "json" };

const tiers: Record<string, string> = {
  Wooden: "de madera",
  Bronze: "de bronce",
  Iron: "de hierro",
  Silver: "de plata",
  "Black Metal": "de metal negro",
  "Black Marble": "de mármol negro",
  Flametal: "de flametal",
  Bloodgold: "de oro de sangre",
};

export const forgeDataVersion = data.gameVersion;

export function forgeIdol(itemId: string) {
  const nameEn = (data.byItemId as Record<string, string>)[itemId];
  const match = nameEn?.match(/^(.+) (Battle|Protection) Idol$/);
  if (!match) return undefined;
  return {
    nameEn,
    nameEs: `Ídolo de ${match[2] === "Battle" ? "batalla" : "protección"} ${tiers[match[1]] ?? match[1]}`,
  };
}
