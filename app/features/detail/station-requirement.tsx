import { byId, items, stationRequirement, stations } from "@/data/catalog";
import { tn } from "@/data/language";

export function StationLevelRequirement({ stationId, stationLevel }: { stationId: string; stationLevel: number }) {
  const requirement = stationRequirement(stationId, stationLevel);
  if (!requirement) return null;
  return (
    <details className="field-station-requirement">
      <summary>
        Requiere {tn(byId(stations, stationId)?.name)} nivel {stationLevel}
      </summary>
      <p>
        Construí {requirement.extensionCount}{" "}
        {requirement.extensionCount === 1 ? "extensión distinta" : "extensiones distintas"} cerca de la estación.
      </p>
      <ul>
        {requirement.group.extensions.map((extension) => (
          <li key={extension.itemId}>{tn(byId(items, extension.itemId)?.name)}</li>
        ))}
      </ul>
    </details>
  );
}
