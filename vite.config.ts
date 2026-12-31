import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  // Puerto fijo: la lista se guarda por dirección, así que no debe cambiar solo.
  server: { port: 3001, strictPort: true },
  preview: { port: 3001, strictPort: true },
});
