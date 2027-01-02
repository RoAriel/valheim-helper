import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

export type Section = "catalog" | "list" | "compare" | "verify";

/** Sección activa y navegación por teclado entre pestañas. */
export function useSections() {
  const [activeView, setActiveView] = useState<Section>("catalog");

  function selectSection(nextSection: Section) {
    setActiveView(nextSection);
    requestAnimationFrame(() => document.getElementById(`${nextSection}-tab`)?.focus());
  }

  function navigateTabs(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!(["ArrowLeft", "ArrowRight", "Home", "End"] as string[]).includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") return selectSection("catalog");
    if (event.key === "End") return selectSection("verify");
    const tabs = ["catalog", "list", "compare", "verify"] as const;
    const current = tabs.indexOf(activeView);
    selectSection(tabs[(current + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]);
  }

  return { activeView, setActiveView, selectSection, navigateTabs };
}
