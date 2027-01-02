![alt text](./cancel.png)

# Valheim Helper

Aplicación de consulta para saber qué se necesita para fabricar y mejorar objetos de Valheim, cuánto hace falta y dónde conseguir cada material. Se ejecuta localmente con Vite + React.

## Estado

- Aplicación `1.2.0`, uso local.
- Catálogo de 505 objetos con datos de Valheim `1.0.7`. La 1.0 todavía tiene datos por confirmar; la auditoría completa llega hasta `0.221.12`.
- Interfaz en español; nombres del juego en español o inglés.

## Uso

Requiere Node.js `22.13` o posterior y pnpm `11.16.0`.

```bash
pnpm install
pnpm app      # compila y sirve en http://localhost:3001/
pnpm dev      # desarrollo, mismo puerto
```

El puerto es fijo porque la lista se guarda por dirección: si está ocupado, el arranque falla.

## Funciones

- **Catálogo:** búsqueda en ambos idiomas, filtros por bioma y categoría, y ficha con fabricación, mejoras, plan de objetivo e ídolo de la Forja del Potencial.
- **Mi lista:** objetivos, lo que ya tenés, lo que falta por bioma y estaciones necesarias. Se puede exportar e importar.
- **Por confirmar:** fichas con datos sin verificar; «Ya lo confirmé» las quita de la lista.
- **ES / EN:** selector de la cabecera.

La lista, el idioma y las confirmaciones se guardan solo en tu navegador.

## Arquitectura

```mermaid
flowchart LR
  J[data/*.json] --> C[data/*.ts: validación y cálculo] --> U[app/: React] --> B[(localStorage)]
  T[Jötunn] -. pnpm data:novedades .-> J
```

- `app/workbench.tsx`: navegación y selección.
- `app/components/`: ficha, catálogo, Mi lista y Por confirmar.
- `data/catalog.ts`: tipos, relaciones y plan de objetivo.
- `data/goal-list.ts`, `data/unverified.ts`, `data/language.ts`, `data/forge-idols.ts`: lógica de cada función.
- `data/wiki-checked.json`: fichas contrastadas con la wiki.

## Datos

El contrato de los JSON está en [`data/README.md`](data/README.md) y el proceso tras un parche en [`docs/actualizacion-de-datos.md`](docs/actualizacion-de-datos.md). Un dato dudoso queda marcado como sin verificar.

## Validación

```bash
pnpm test && pnpm lint && pnpm typecheck && pnpm format:check
pnpm test:e2e   # la primera vez: pnpm exec playwright install chromium
```

Más información en [`docs/`](docs/README.md) y [`CHANGELOG.md`](CHANGELOG.md).
