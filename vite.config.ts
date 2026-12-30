import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Connect, type Plugin } from "vite";
import { buildUpdateDiagnosis } from "./data/update-check.ts";

const updateStatus: Connect.NextHandleFunction = async (_request, response) => {
  response.setHeader("content-type", "application/json");
  response.setHeader("cache-control", "no-store");
  response.end(JSON.stringify(await buildUpdateDiagnosis()));
};

// Única ruta "de servidor": consulta fuentes externas sin problemas de CORS.
const localApi: Plugin = {
  name: "local-api",
  configureServer: (server) => void server.middlewares.use("/api/update-status", updateStatus),
  configurePreviewServer: (server) => void server.middlewares.use("/api/update-status", updateStatus),
};

export default defineConfig({
  plugins: [react(), localApi],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  // Puerto fijo: la lista se guarda por dirección, así que no debe cambiar solo.
  server: { port: 3001, strictPort: true },
  preview: { port: 3001, strictPort: true },
});
