import { tn } from "@/data/language";
import { useRef } from "react";
import { useSyncExternalStore } from "react";
import { getLanguage, setLanguage, subscribeLanguage } from "@/data/language";
import { UnverifiedList, usePendingCount } from "./features/verify/unverified";
import { CompareFood } from "./features/compare/compare-food";
import { addGoal } from "@/data/goal-list";
import { useGoalList } from "./features/goals/use-goal-list";
import { GoalListView } from "./features/goals/goal-list";
import { ItemDetail } from "./features/detail/item-detail";
import { AppHeader, BiomeNavigation, ItemList } from "./features/catalog/catalog-navigation";
import { CatalogFilters, CatalogSearch } from "./features/catalog/catalog-filters";
import { useCatalogNavigation } from "./features/catalog/use-catalog-navigation";
import { useSections } from "./use-sections";

export default function Workbench() {
  const { activeView, setActiveView, selectSection, navigateTabs } = useSections();
  const detailRef = useRef<HTMLElement>(null);
  const catalogRef = useRef<HTMLElement>(null);
  const {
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
  } = useCatalogNavigation(detailRef);
  const [goalList, setGoalList] = useGoalList();
  const language = useSyncExternalStore(subscribeLanguage, getLanguage, getLanguage);
  const pending = usePendingCount();

  return (
    <main className="field-sample">
      <p className="sr-only" aria-live="polite">
        {selected ? `Objeto seleccionado: ${tn(selected.name)}` : "No hay objetos en los resultados"}
      </p>
      <AppHeader
        search={activeView === "catalog" ? <CatalogSearch query={query} onQueryChange={changeQuery} /> : undefined}
        language={language}
        onLanguage={setLanguage}
        activeView={activeView}
        pending={pending}
        onSelect={selectSection}
        onKeyDown={navigateTabs}
      />

      {activeView === "list" ? (
        <div id="list-panel" role="tabpanel" aria-labelledby="list-tab">
          <GoalListView
            list={goalList}
            onChange={setGoalList}
            onOpenItem={(itemId) => {
              setActiveView("catalog");
              selectRelatedItem(itemId);
            }}
          />
        </div>
      ) : activeView === "compare" ? (
        <div id="compare-panel" role="tabpanel" aria-labelledby="compare-tab">
          <CompareFood
            onOpenItem={(itemId) => {
              setActiveView("catalog");
              selectRelatedItem(itemId);
            }}
          />
        </div>
      ) : activeView === "verify" ? (
        <div id="verify-panel" role="tabpanel" aria-labelledby="verify-tab">
          <UnverifiedList
            onOpenItem={(itemId) => {
              setActiveView("catalog");
              selectRelatedItem(itemId);
            }}
          />
        </div>
      ) : (
        <section id="catalog-panel" role="tabpanel" aria-labelledby="catalog-tab" className="field-layout">
          <BiomeNavigation selectedId={biomeId} onSelect={selectBiome} />

          <CatalogFilters
            biomeId={biomeId}
            query={query}
            category={category}
            subcategoryId={subcategoryId}
            foodFocus={foodFocus}
            infrastructureFocus={infrastructureFocus}
            resultCount={filteredItems.length}
            onQueryChange={changeQuery}
            onCategoryChange={selectCategory}
            onSubcategoryChange={selectSubcategory}
            onFoodFocusChange={selectFoodFocus}
            onInfrastructureFocusChange={selectInfrastructureFocus}
            onBiomeClear={() => selectBiome("all")}
            onClear={clearFilters}
          />

          <section ref={catalogRef} className="field-catalog" aria-label="Catálogo en modo planificación">
            <ItemList entries={filteredItems} selectedId={selected?.id} onSelect={selectItem} />
          </section>

          {selected ? (
            <ItemDetail
              itemId={selected.id}
              detailRef={detailRef}
              onBackToResults={() => catalogRef.current?.scrollIntoView({ block: "start" })}
              onSelectItem={selectRelatedItem}
              listLevel={goalList.goals.find((goal) => goal.itemId === selected.id)?.level}
              onAddGoal={(level) => setGoalList((list) => addGoal(list, selected.id, level))}
            />
          ) : (
            <aside ref={detailRef} className="field-detail field-detail-empty" aria-label="Sin objeto seleccionado">
              <p className="eyebrow">SIN RESULTADOS</p>
              <h2>Ajustá la búsqueda</h2>
              <p>Probá con otro término o limpiá los filtros para volver al catálogo completo.</p>
              <button onClick={clearFilters}>Limpiar filtros</button>
            </aside>
          )}
          <aside className="side-list" aria-label="Mi lista">
            <GoalListView list={goalList} onChange={setGoalList} onOpenItem={selectRelatedItem} />
          </aside>
        </section>
      )}
    </main>
  );
}
