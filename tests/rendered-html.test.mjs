import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

test("renderiza el catálogo ampliado de Valheim Helper", async () => {
  const server = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: "custom",
    logLevel: "error",
  });
  try {
    const { default: Workbench } = await server.ssrLoadModule("/app/workbench.tsx");
    const html = renderToString(createElement(Workbench));
    for (const pattern of [
      /Por confirmar/,
      /Valheim <!-- -->1\.0\.7/,
      /Buscar por objeto o nombre en inglés/,
      /Progresión por bioma/,
      /505<!-- --> objetos/,
      /Hacha de sílex/,
    ])
      assert.match(html, pattern);
  } finally {
    await server.close();
  }
});
