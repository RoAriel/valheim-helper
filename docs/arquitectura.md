# Arquitectura y guía de lectura

## Capas

| Carpeta | Responsabilidad | Regla |
|---|---|---|
| `data/*.json` | El catálogo | Solo datos |
| `data/*.ts` | Validar, relacionar y calcular | Sin React ni DOM de la interfaz |
| `app/features/*` | Una carpeta por funcionalidad | Pantalla y estado de esa función |
| `app/workbench.tsx` | Unir las funcionalidades | Sin cálculos propios |
| `e2e/`, `tests/` | Comprobar interfaz y lógica | |

## Funcionalidades (`app/features/`)

- `catalog/`: filtros, lista y sincronización con la dirección (`url-state.ts` es puro; `use-catalog-navigation.ts` tiene el estado).
- `detail/`: la ficha. `item-detail.tsx` arma las secciones; cada sección tiene su archivo.
- `goals/`: Mi lista y su guardado.
- `compare/`: comparador de comida.
- `verify/`: fichas por confirmar.

## Recorrido sugerido para aprender

1. `app/main.tsx` y `app/workbench.tsx`: cómo se compone la app.
2. `features/compare/` con `data/compare-food.ts`: la función más chica, completa de datos a pantalla y pruebas.
3. `features/goals/` con `data/goal-list.ts`: estado persistente y saneamiento de datos guardados.
4. `features/detail/`: composición de componentes y recursión (`costs.tsx`).
5. `features/catalog/`: hooks propios, historial del navegador y teclado.
6. `data/catalog.ts`: modelo y validación.

## Pendiente conocido

- `data/catalog.ts` reúne tipos, validación y cálculos.
- `app/globals.css` es una sola hoja para toda la interfaz.
- Queda el código del inventario editorial, que ya no tiene pantalla.
- Algunas pruebas dependen de la cantidad de objetos.
