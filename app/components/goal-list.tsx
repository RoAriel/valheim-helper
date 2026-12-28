import { byId, items, stations } from "@/data/catalog";
import { summarizeList, type GoalList } from "@/data/goal-list";

export function GoalListView({ list, onChange, onOpenItem }: { list: GoalList; onChange: (list: GoalList) => void; onOpenItem: (itemId: string) => void }) {
  const { rows, stations: needed, biomeNames } = summarizeList(list);
  if (!list.goals.length) return <div className="goal-list"><h2>Mi lista</h2><p>Todavía no agregaste objetivos. Abrí una ficha del catálogo y usá «Agregar a mi lista».</p></div>;
  return <div className="goal-list">
    <h2>Mi lista</h2>
    <ul>{list.goals.map((goal) => <li key={goal.itemId}>
      <button className="field-related-link" onClick={() => onOpenItem(goal.itemId)}>{byId(items, goal.itemId)!.name.es}</button>
      <span>Nivel {goal.level}</span>
      <label>Veces <input type="number" min={1} value={goal.times} onChange={(event) => onChange({ ...list, goals: list.goals.map((entry) => entry.itemId === goal.itemId ? { ...entry, times: Math.max(1, Math.floor(Number(event.target.value)) || 1) } : entry) })} /></label>
      <button aria-label={`Quitar ${byId(items, goal.itemId)!.name.es}`} onClick={() => onChange({ ...list, goals: list.goals.filter((entry) => entry.itemId !== goal.itemId) })}>Quitar</button>
    </li>)}</ul>
    <h3>Estaciones</h3>
    <div className="field-tags">{needed.map((station) => <span key={station.id}>⚒ {byId(stations, station.id)?.name.es} · nivel {station.level}</span>)}</div>
    <h3>Biomas a visitar</h3>
    <div className="field-tags">{biomeNames.length ? biomeNames.map((name) => <span key={name}>{name}</span>) : <span>Ya tenés todo</span>}</div>
    <h3>Materiales</h3>
    <ul>{rows.map((row) => <li key={row.materialId} className={row.missing ? "" : "done"}>
      <span><strong>{row.material.name.es}</strong><small>{row.from.map((source) => source.name.es).join(" · ")}</small></span>
      <span>Necesito {row.amount}</span>
      <label>Tengo <input type="number" min={0} aria-label={`Tengo ${row.material.name.es}`} value={row.have || ""} placeholder="0" onChange={(event) => onChange({ ...list, owned: { ...list.owned, [row.materialId]: Math.max(0, Math.floor(Number(event.target.value)) || 0) } })} /></label>
      <b>{row.missing ? `Faltan ${row.missing}` : "✓ Completo"}</b>
    </li>)}</ul>
  </div>;
}
