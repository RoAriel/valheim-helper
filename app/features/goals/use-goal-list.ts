import { useEffect, useState } from "react";
import { emptyList, sanitizeList, type GoalList } from "@/data/goal-list";

const KEY = "valheim-helper:goals:v1";

function load(): GoalList {
  try {
    return sanitizeList(JSON.parse(window.localStorage.getItem(KEY) ?? "null"));
  } catch {
    return emptyList;
  }
}

export function useGoalList() {
  const [list, setList] = useState<GoalList>(() => (typeof window === "undefined" ? emptyList : load()));
  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
      // Sin almacenamiento disponible la lista dura lo que la pestaña.
    }
  }, [list]);
  return [list, setList] as const;
}
