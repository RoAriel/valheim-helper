import { useState } from "react";
import { byId, biomes } from "@/data/catalog";
import { plateTotals, rankFoods, reachableBiomes, type Priority } from "@/data/compare-food";
import { tn } from "@/data/language";

const labels: Record<Priority, string> = { health: "Vida", stamina: "Aguante", eitr: "Eitr" };
const priorities = Object.keys(labels) as Priority[];

export function CompareFood({ onOpenItem }: { onOpenItem: (itemId: string) => void }) {
  const [biomeId, setBiome] = useState("mistlands");
  const [priority, setPriority] = useState<Priority>("eitr");
  const [plateIds, setPlate] = useState<string[]>([]);

  const ranked = rankFoods(biomeId, priority);
  const everything = priorities.flatMap((key) => rankFoods("deep_north", key));
  const plate = plateIds.map((id) => everything.find((food) => food.item.id === id)!);
  const totals = plateTotals(plate);
  const toggle = (id: string) =>
    setPlate((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : current.length < 3 ? [...current, id] : current,
    );

  return (
    <div className="compare">
      <header>
        <h2>Comparar comida</h2>
        <label>
          Llegué hasta{" "}
          <select value={biomeId} onChange={(event) => setBiome(event.target.value)}>
            {reachableBiomes.map((biome) => (
              <option key={biome.id} value={biome.id}>
                {tn(biome.name)}
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Priorizar">
          {priorities.map((key) => (
            <button key={key} aria-pressed={priority === key} onClick={() => setPriority(key)}>
              {labels[key]}
            </button>
          ))}
        </div>
      </header>

      <section className="plate" aria-label="Mi plato">
        <h3>Mi plato ({plate.length} de 3)</h3>
        <ul>
          {plate.map((food) => (
            <li key={food.item.id}>
              <button aria-label={`Sacar ${tn(food.item.name)}`} onClick={() => toggle(food.item.id)}>
                {food.item.icon} {tn(food.item.name)} ✕
              </button>
            </li>
          ))}
        </ul>
        <dl>
          {priorities.map((key) => (
            <div key={key}>
              <dt>{labels[key]}</dt>
              <dd>+{totals[key]}</dd>
            </div>
          ))}
        </dl>
      </section>

      {ranked.length ? (
        <div className="compare-scroll">
          <table>
            <thead>
              <tr>
                <th>Comida</th>
                {priorities.map((key) => (
                  <th key={key} className={key === priority ? "chosen" : ""}>
                    {labels[key]}
                  </th>
                ))}
                <th>Minutos</th>
                <th>Plato</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((food) => (
                <tr key={food.item.id} data-biome={food.item.stageBiomeId}>
                  <td>
                    <button className="link" onClick={() => onOpenItem(food.item.id)}>
                      {food.item.icon} {tn(food.item.name)}
                    </button>
                    <small>
                      {byId(biomes, food.item.stageBiomeId)?.theme.symbol}{" "}
                      {tn(byId(biomes, food.item.stageBiomeId)?.name)}
                    </small>
                  </td>
                  {priorities.map((key) => (
                    <td key={key} className={key === priority ? "chosen" : ""}>
                      {food[key] || "—"}
                    </td>
                  ))}
                  <td>{food.minutes}</td>
                  <td>
                    <button
                      aria-pressed={plateIds.includes(food.item.id)}
                      aria-label={`Sumar ${tn(food.item.name)} al plato`}
                      disabled={plate.length === 3 && !plateIds.includes(food.item.id)}
                      onClick={() => toggle(food.item.id)}
                    >
                      {plateIds.includes(food.item.id) ? "✓" : "＋"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Hasta ese bioma no hay comidas que den {labels[priority].toLowerCase()}.</p>
      )}
    </div>
  );
}
