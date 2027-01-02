/** Idioma de los nombres del juego (la interfaz queda en español). */
export type Language = "es" | "en";

const KEY = "valheim-helper:names:v1";
let current: Language = "es";
try {
  if (globalThis.localStorage?.getItem(KEY) === "en") current = "en";
} catch {
  // Sin almacenamiento arranca en español.
}
const listeners = new Set<() => void>();

export const getLanguage = () => current;

export function setLanguage(next: Language) {
  current = next;
  try {
    globalThis.localStorage?.setItem(KEY, next);
  } catch {
    // La elección dura lo que la pestaña.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type Name = { es: string; en: string };
/** Nombre en el idioma elegido. */
export function tn(name: Name): string;
export function tn(name: Name | undefined): string | undefined;
export function tn(name: Name | undefined) {
  return name?.[current];
}
/** El otro nombre, para el subtítulo. */
export const altName = (name: Name | undefined) => name?.[current === "es" ? "en" : "es"];
