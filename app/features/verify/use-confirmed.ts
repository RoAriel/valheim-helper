import { useSyncExternalStore } from "react";

const KEY = "valheim-helper:confirmed:v1";
const listeners = new Set<() => void>();
let memory = "[]";

function read() {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return memory;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function parse(value: string): string[] {
  try {
    const data: unknown = JSON.parse(value);
    return Array.isArray(data) ? data.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function useConfirmed() {
  const confirmed = parse(useSyncExternalStore(subscribe, read, () => "[]"));
  const toggle = (itemId: string) => {
    memory = JSON.stringify(
      confirmed.includes(itemId) ? confirmed.filter((id) => id !== itemId) : [...confirmed, itemId],
    );
    try {
      window.localStorage.setItem(KEY, memory);
    } catch {
      // Sin almacenamiento la marca dura lo que la pestaña.
    }
    listeners.forEach((listener) => listener());
  };
  return [confirmed, toggle] as const;
}
