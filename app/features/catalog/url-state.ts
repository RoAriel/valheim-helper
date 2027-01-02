import { biomes, items, subcategories } from "@/data/catalog";
import { type CatalogCategory, type FoodFocus, type InfrastructureFocus } from "@/data/catalog-filters";
import { catalogCategories } from "./catalog-categories";

export type NavigationState = {
  biomeId: string;
  query: string;
  category: CatalogCategory;
  subcategoryId: string;
  foodFocus: FoodFocus;
  infrastructureFocus: InfrastructureFocus;
  selectedId: string;
};

export function navigationFromUrl(): Partial<NavigationState> {
  const parameters = new URLSearchParams(window.location.search);
  const biomeId = parameters.get("biome");
  const category = parameters.get("category");
  const subcategoryId = parameters.get("subcategory");
  const foodFocus = parameters.get("benefit");
  const infrastructureFocus = parameters.get("function");
  const selectedId = parameters.get("item");
  return {
    biomeId: biomeId === "all" || biomes.some((entry) => entry.id === biomeId) ? (biomeId ?? undefined) : undefined,
    query: parameters.get("q") ?? undefined,
    category: catalogCategories.includes(category as CatalogCategory) ? (category as CatalogCategory) : undefined,
    subcategoryId:
      subcategoryId === "all" || subcategories.some((entry) => entry.id === subcategoryId)
        ? (subcategoryId ?? undefined)
        : undefined,
    foodFocus: ["all", "health", "stamina", "eitr", "healing", "resistance", "mobility"].includes(foodFocus ?? "")
      ? (foodFocus as FoodFocus)
      : undefined,
    infrastructureFocus: ["all", "stations_processing"].includes(infrastructureFocus ?? "")
      ? (infrastructureFocus as InfrastructureFocus)
      : undefined,
    selectedId: items.some((entry) => entry.id === selectedId) ? (selectedId ?? undefined) : undefined,
  };
}

export function urlForNavigation(state: NavigationState) {
  const parameters = new URLSearchParams();
  if (state.biomeId !== "all") parameters.set("biome", state.biomeId);
  if (state.query) parameters.set("q", state.query);
  if (state.category !== "Todos") parameters.set("category", state.category);
  if (state.subcategoryId !== "all") parameters.set("subcategory", state.subcategoryId);
  if (state.foodFocus !== "all") parameters.set("benefit", state.foodFocus);
  if (state.infrastructureFocus !== "all") parameters.set("function", state.infrastructureFocus);
  if (state.selectedId !== items[0].id) parameters.set("item", state.selectedId);
  const query = parameters.toString();
  return `${window.location.pathname}${query ? `?${query}` : ""}`;
}
