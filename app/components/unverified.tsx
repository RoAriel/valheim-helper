import { tn } from "@/data/language";
import { biomes } from "@/data/catalog";
import { unverifiedItems, unverifiedReasons } from "@/data/unverified";
import { useConfirmed } from "../use-confirmed";

export function UnverifiedNotice({ itemId }: { itemId: string }) {
  const [confirmed, toggle] = useConfirmed();
  const reasons = unverifiedReasons(itemId);
  if (!reasons.length) return null;
  const done = confirmed.includes(itemId);
  return (
    <p className={done ? "unverified done" : "unverified"}>
      <span>{done ? "✓ Confirmado por vos en el juego" : `⚠ Sin verificar. ${reasons.join(" · ")}`}</span>
      <button onClick={() => toggle(itemId)}>{done ? "Desmarcar" : "Ya lo confirmé"}</button>
    </p>
  );
}

export function usePendingCount() {
  const [confirmed] = useConfirmed();
  return unverifiedItems().filter((item) => !confirmed.includes(item.id)).length;
}

export function UnverifiedList({ onOpenItem }: { onOpenItem: (itemId: string) => void }) {
  const [confirmed] = useConfirmed();
  const pending = unverifiedItems().filter((item) => !confirmed.includes(item.id));
  return (
    <div className="unverified-list">
      <h2>Por confirmar en el juego</h2>
      <p>Abrí una ficha para ver qué dato falta confirmar y marcala cuando lo veas en tu partida.</p>
      {biomes.map((biome) => {
        const group = pending.filter((item) => item.stageBiomeId === biome.id);
        if (!group.length) return null;
        return (
          <details key={biome.id}>
            <summary>
              {tn(biome.name)} ({group.length})
            </summary>
            <ul>
              {group.map((item) => (
                <li key={item.id}>
                  <button onClick={() => onOpenItem(item.id)}>{tn(item.name)}</button>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
