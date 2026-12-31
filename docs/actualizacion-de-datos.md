# Actualización de datos

Después de un parche del juego:

1. `pnpm data:novedades` muestra las recetas y piezas nuevas, cambiadas o quitadas en Jötunn desde la última revisión.
2. Contrastá los cambios (wiki o juego) y editá los JSON de `data/`.
3. Corré `pnpm test` y `pnpm lint`.
4. `pnpm data:novedades --aceptar` guarda ese estado como la nueva base.

`data/update-candidates.json` conserva el registro histórico de las decisiones editoriales.
