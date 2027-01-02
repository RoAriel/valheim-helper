import { forgeDataVersion, forgeIdol } from "@/data/forge-idols";

export function ForgeSection({ idol }: { idol: NonNullable<ReturnType<typeof forgeIdol>> }) {
  return (
    <section className="field-block" aria-label="Forja del Potencial">
      <div className="field-block-title">
        <h3>Forja del Potencial</h3>
        <span>Mountains</span>
      </div>
      <p className="field-output">
        <strong>×1 {idol.nameEs}</strong> ({idol.nameEn}) por intento, sin otros materiales.
      </p>
      <p>65 % de subir un nivel. 35 % de destruir el objeto, con devolución parcial de materiales.</p>
      <p>
        <small>Ídolo según datos {forgeDataVersion}; confirmalo en la forja, el parche 1.0.30 corrigió algunos.</small>
      </p>
    </section>
  );
}
