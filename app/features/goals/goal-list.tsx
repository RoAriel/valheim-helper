import { tn } from "@/data/language";
import { biomes, byId, items, stations } from "@/data/catalog";
import { sanitizeList, summarizeList, type Goal, type GoalList } from "@/data/goal-list";

type Props = { list: GoalList; onChange: (list: GoalList) => void; onOpenItem: (itemId: string) => void };
const whole = (value: string, min: number) => Math.max(min, Math.floor(Number(value)) || 0);

function download(list: GoalList) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: "valheim-mi-lista.json" }).click();
  URL.revokeObjectURL(url);
}

function Backup({ list, onChange }: Pick<Props, "list" | "onChange">) {
  return (
    <div className="goal-backup">
      {list.goals.length > 0 && <button onClick={() => download(list)}>Exportar lista</button>}
      <label>
        Importar lista (reemplaza la actual){" "}
        <input
          type="file"
          accept="application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try {
              const next = sanitizeList(JSON.parse(await file.text()));
              if (next.goals.length) onChange(next);
              else window.alert("El archivo no tiene objetivos válidos.");
            } catch {
              window.alert("No se pudo leer el archivo.");
            }
          }}
        />
      </label>
    </div>
  );
}

export function GoalListView({ list, onChange, onOpenItem }: Props) {
  if (!list.goals.length)
    return (
      <div className="goal-list goal-empty">
        <h2>Tu lista está vacía</h2>
        <p>Abrí una ficha del catálogo y tocá «Agregar a mi lista». Acá vas a ver qué juntar y dónde.</p>
        <Backup list={list} onChange={onChange} />
      </div>
    );

  const { rows, route, stations: needed } = summarizeList(list);
  const complete = rows.filter((row) => !row.missing).length;
  const setOwned = (id: string, amount: number) => onChange({ ...list, owned: { ...list.owned, [id]: amount } });
  const setGoal = (itemId: string, change: Partial<Goal>) =>
    onChange({ ...list, goals: list.goals.map((goal) => (goal.itemId === itemId ? { ...goal, ...change } : goal)) });

  return (
    <div className="goal-list">
      <header className="goal-summary">
        <h2>Mi lista</h2>
        <p>
          {complete === rows.length ? "Tenés todo. A fabricar." : `${complete} de ${rows.length} materiales completos`}
        </p>
        <progress value={complete} max={rows.length} aria-label="Materiales completos" />
      </header>
      <aside>
        <Backup list={list} onChange={onChange} />
        <h3>Objetivos</h3>
        <ul>
          {list.goals.map((goal) => {
            const item = byId(items, goal.itemId)!;
            return (
              <li key={goal.itemId} className="goal-card">
                <span aria-hidden="true">{item.icon}</span>
                <div>
                  <button className="goal-name" onClick={() => onOpenItem(goal.itemId)}>
                    {tn(item.name)}
                  </button>
                  <small>Nivel {goal.level}</small>
                </div>
                <label>
                  Veces{" "}
                  <input
                    type="number"
                    min={1}
                    value={goal.times}
                    onChange={(event) => setGoal(goal.itemId, { times: whole(event.target.value, 1) })}
                  />
                </label>
                <button
                  className="goal-remove"
                  aria-label={`Quitar ${tn(item.name)}`}
                  onClick={() =>
                    onChange({ ...list, goals: list.goals.filter((entry) => entry.itemId !== goal.itemId) })
                  }
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
        <h3>Estaciones</h3>
        <ul>
          {needed.map((station) => (
            <li key={station.id} className="goal-station">
              <span>{tn(byId(stations, station.id)?.name)}</span>
              <b>Nivel {station.level}</b>
            </li>
          ))}
        </ul>
      </aside>
      <section aria-label="Materiales por bioma">
        {route.map((group) => (
          <div
            key={group.name}
            className="goal-biome"
            data-biome={biomes.find((biome) => biome.name.es === group.name)?.id}
          >
            <h3>
              <span>
                <i aria-hidden="true">{biomes.find((biome) => biome.name.es === group.name)?.theme.symbol}</i>{" "}
                {group.name}
              </span>
              <small>
                {group.rows.some((row) => row.missing)
                  ? `${group.rows.filter((row) => row.missing).length} por juntar`
                  : "Completo"}
              </small>
            </h3>
            <ul>
              {group.rows.map((row) => (
                <li key={row.materialId} className={row.missing ? "goal-row" : "goal-row done"}>
                  <div>
                    <strong>{row.material.name.es}</strong>
                    <small>{row.from.map((source) => source.name.es).join(", ")}</small>
                  </div>
                  <label>
                    Tengo{" "}
                    <input
                      type="number"
                      min={0}
                      aria-label={`Tengo ${tn(row.material.name)}`}
                      value={row.have || ""}
                      placeholder="0"
                      onChange={(event) => setOwned(row.materialId, whole(event.target.value, 0))}
                    />{" "}
                    de {row.amount}
                  </label>
                  <button
                    className="goal-check"
                    aria-pressed={!row.missing}
                    aria-label={`Marcar ${tn(row.material.name)} como completo`}
                    onClick={() => setOwned(row.materialId, row.missing ? row.amount : 0)}
                  >
                    ✓
                  </button>
                  <b>{row.missing ? `Faltan ${row.missing}` : "Completo"}</b>
                  <progress value={Math.min(row.have, row.amount)} max={row.amount} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
