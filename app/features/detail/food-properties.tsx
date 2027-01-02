import { foodEffects } from "@/data/catalog";

export function FoodProperties({ foodEffect }: { foodEffect: (typeof foodEffects)[number] }) {
  return (
    <section className="field-block field-properties" aria-label="Propiedades del consumible">
      <div className="field-block-title">
        <h3>Propiedades</h3>
        <span>{formatDuration(foodEffect.durationSeconds)}</span>
      </div>
      <div className="field-stat-grid">
        {foodEffect.health && <Stat label="Salud" value={foodEffect.health} />}
        {foodEffect.stamina && <Stat label="Aguante" value={foodEffect.stamina} />}
        {foodEffect.eitr && <Stat label="Eitr" value={foodEffect.eitr} />}
        {foodEffect.healing && <Stat label="Curación" value={`${foodEffect.healing}/tick`} />}
      </div>
      {foodEffect.effects?.length && (
        <ul className="field-effects">
          {foodEffect.effects.map((effect) => (
            <li key={effect}>{effect}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function formatDuration(seconds?: number) {
  if (!seconds) return "Duración no especificada";
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder ? `${minutes} min ${remainder} s` : `${minutes} min`;
}
