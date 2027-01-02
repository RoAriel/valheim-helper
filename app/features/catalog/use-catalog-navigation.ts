import { byId, items, subcategories } from "@/data/catalog";
import {
  filterCatalogItems,
  resolveSelectedItem,
  type CatalogCategory,
  type FoodFocus,
  type InfrastructureFocus,
} from "@/data/catalog-filters";
import { useState, useEffect, useMemo, useRef, type RefObject } from "react";
import { type NavigationState, navigationFromUrl, urlForNavigation } from "./url-state";

/** Filtros y selección del catálogo, sincronizados con la dirección del navegador. */
export function useCatalogNavigation(detailRef: RefObject<HTMLElement | null>) {
  const [biomeId, setBiomeId] = useState("all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CatalogCategory>("Todos");
  const [subcategoryId, setSubcategoryId] = useState("all");
  const [foodFocus, setFoodFocus] = useState<FoodFocus>("all");
  const [infrastructureFocus, setInfrastructureFocus] = useState<InfrastructureFocus>("all");
  const [selectedId, setSelectedId] = useState(items[0].id);
  const navigationReady = useRef(false);

  const filteredItems = useMemo(
    () => filterCatalogItems({ biomeId, query, category, subcategoryId, foodFocus, infrastructureFocus }),
    [biomeId, category, foodFocus, infrastructureFocus, query, subcategoryId],
  );
  const selected = resolveSelectedItem(filteredItems, selectedId);

  const navigationState = { biomeId, query, category, subcategoryId, foodFocus, infrastructureFocus, selectedId };

  function restoreNavigation(state: Partial<NavigationState>) {
    setBiomeId(state.biomeId ?? "all");
    setQuery(state.query ?? "");
    setCategory(state.category ?? "Todos");
    setSubcategoryId(state.subcategoryId ?? "all");
    setFoodFocus(state.foodFocus ?? "all");
    setInfrastructureFocus(state.infrastructureFocus ?? "all");
    setSelectedId(state.selectedId ?? items[0].id);
  }

  function updateNavigation(mode: "push" | "replace", overrides: Partial<NavigationState>) {
    if (!navigationReady.current) return;
    window.history[mode === "push" ? "pushState" : "replaceState"](
      {},
      "",
      urlForNavigation({ ...navigationState, ...overrides }),
    );
  }

  useEffect(() => {
    navigationReady.current = true;
    const initialRestore = window.setTimeout(() => restoreNavigation(navigationFromUrl()), 0);
    const restoreFromHistory = () => restoreNavigation(navigationFromUrl());
    window.addEventListener("popstate", restoreFromHistory);
    return () => {
      window.clearTimeout(initialRestore);
      window.removeEventListener("popstate", restoreFromHistory);
    };
  }, []);

  useEffect(() => {
    if (!navigationReady.current || !selected || selected.id === selectedId) return;
    const nextSelectedId = selected.id;
    window.history.replaceState(
      {},
      "",
      urlForNavigation({
        biomeId,
        query,
        category,
        subcategoryId,
        foodFocus,
        infrastructureFocus,
        selectedId: nextSelectedId,
      }),
    );
    queueMicrotask(() => setSelectedId(nextSelectedId));
  }, [biomeId, category, foodFocus, infrastructureFocus, query, selected, selectedId, subcategoryId]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (event.target instanceof HTMLSelectElement) return;
      if (query) {
        event.preventDefault();
        window.history.replaceState(
          {},
          "",
          urlForNavigation({ biomeId, query: "", category, subcategoryId, foodFocus, infrastructureFocus, selectedId }),
        );
        setQuery("");
        return;
      }
      if (
        biomeId === "all" &&
        category === "Todos" &&
        subcategoryId === "all" &&
        foodFocus === "all" &&
        infrastructureFocus === "all"
      )
        return;
      event.preventDefault();
      window.history.pushState(
        {},
        "",
        urlForNavigation({
          biomeId: "all",
          query: "",
          category: "Todos",
          subcategoryId: "all",
          foodFocus: "all",
          infrastructureFocus: "all",
          selectedId,
        }),
      );
      setBiomeId("all");
      setCategory("Todos");
      setSubcategoryId("all");
      setFoodFocus("all");
      setInfrastructureFocus("all");
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [biomeId, category, foodFocus, infrastructureFocus, query, selectedId, subcategoryId]);

  function clearFilters() {
    updateNavigation("push", {
      biomeId: "all",
      query: "",
      category: "Todos",
      subcategoryId: "all",
      foodFocus: "all",
      infrastructureFocus: "all",
    });
    setBiomeId("all");
    setQuery("");
    setCategory("Todos");
    setSubcategoryId("all");
    setFoodFocus("all");
    setInfrastructureFocus("all");
  }

  function selectCategory(nextCategory: CatalogCategory) {
    updateNavigation("push", {
      category: nextCategory,
      subcategoryId: "all",
      foodFocus: nextCategory === "Comida" ? foodFocus : "all",
      infrastructureFocus: nextCategory === "Construcción" ? infrastructureFocus : "all",
    });
    setCategory(nextCategory);
    setSubcategoryId("all");
    if (nextCategory !== "Comida") setFoodFocus("all");
    if (nextCategory !== "Construcción") setInfrastructureFocus("all");
  }

  function selectItem(itemId: string) {
    updateNavigation("push", { selectedId: itemId });
    setSelectedId(itemId);
    if (window.matchMedia("(max-width: 780px)").matches) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: "start" }));
    }
  }

  function selectRelatedItem(itemId: string) {
    const target = byId(items, itemId)!;
    const next: NavigationState = { ...navigationState, query: "", selectedId: itemId };
    if (next.biomeId !== "all" && next.biomeId !== target.stageBiomeId) next.biomeId = "all";
    if (next.category !== "Todos" && next.category !== target.category) next.category = "Todos";
    if (next.subcategoryId !== "all" && !byId(subcategories, next.subcategoryId)?.itemIds.includes(itemId))
      next.subcategoryId = "all";
    if (
      next.foodFocus !== "all" &&
      !filterCatalogItems({
        ...next,
        biomeId: "all",
        category: "Todos",
        subcategoryId: "all",
        infrastructureFocus: "all",
      }).some((entry) => entry.id === itemId)
    )
      next.foodFocus = "all";
    if (
      next.infrastructureFocus !== "all" &&
      !filterCatalogItems({ ...next, biomeId: "all", category: "Todos", subcategoryId: "all", foodFocus: "all" }).some(
        (entry) => entry.id === itemId,
      )
    )
      next.infrastructureFocus = "all";
    window.history.pushState({}, "", urlForNavigation(next));
    setBiomeId(next.biomeId);
    setQuery(next.query);
    setCategory(next.category);
    setSubcategoryId(next.subcategoryId);
    setFoodFocus(next.foodFocus);
    setInfrastructureFocus(next.infrastructureFocus);
    setSelectedId(itemId);
    if (window.matchMedia("(max-width: 780px)").matches)
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: "start" }));
  }

  function selectBiome(nextBiomeId: string) {
    updateNavigation("push", { biomeId: nextBiomeId });
    setBiomeId(nextBiomeId);
  }

  function changeQuery(nextQuery: string) {
    updateNavigation("replace", { query: nextQuery });
    setQuery(nextQuery);
  }

  function selectSubcategory(nextSubcategoryId: string) {
    updateNavigation("push", { subcategoryId: nextSubcategoryId });
    setSubcategoryId(nextSubcategoryId);
  }

  function selectFoodFocus(nextFoodFocus: FoodFocus) {
    updateNavigation("push", { foodFocus: nextFoodFocus });
    setFoodFocus(nextFoodFocus);
  }

  function selectInfrastructureFocus(nextFocus: InfrastructureFocus) {
    updateNavigation("push", { infrastructureFocus: nextFocus });
    setInfrastructureFocus(nextFocus);
  }

  return {
    biomeId,
    query,
    category,
    subcategoryId,
    foodFocus,
    infrastructureFocus,
    filteredItems,
    selected,
    clearFilters,
    selectCategory,
    selectItem,
    selectRelatedItem,
    selectBiome,
    changeQuery,
    selectSubcategory,
    selectFoodFocus,
    selectInfrastructureFocus,
  };
}
