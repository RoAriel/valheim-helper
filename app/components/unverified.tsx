import { tn } from "@/data/language";
import { unverifiedItems, unverifiedReasons } from "@/data/unverified";
import { useConfirmed } from "../use-confirmed";

export function UnverifiedNotice({ itemId }: { itemId: string }) {
  const [confirmed, toggle] = useConfirmed();
  const reasons = unverifiedReasons(itemId);
  if (!reasons.length) return null;
  const done = confirmed.includes(itemId);
  return <p className={done ? "unverified done" : "unverified"}>
    <span>{done ? "✓ Confirmado por vos en el juego" : `⚠ Sin verificar. ${reasons.join(" · ")}`}</span>
    <button onClick={() => toggle(itemId)}>{done ? "Desmarcar" : "Ya lo confirmé"}</button>
  </p>;
}

export function UnverifiedList({ onOpenItem }: { onOpenItem: (itemId: string) => void }) {
  const [confirmed] = useConfirmed();
  const pending = unverifiedItems().filter((item) => !confirmed.includes(item.id));
  return <details className="unverified-list">
    <summary>Fichas para confirmar en el juego ({pending.length})</summary>
    <ul>{pending.map((item) => <li key={item.id}><button onClick={() => onOpenItem(item.id)}>{tn(item.name)}</button></li>)}</ul>
  </details>;
}
