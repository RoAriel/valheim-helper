import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // React y el catálogo van en archivos propios: ninguno supera el límite de 500 kB.
        codeSplitting: {
          groups: [
            { name: "vendor", test: /node_modules/ },
            { name: "catalogo", test: /[\\/]data[\\/].*\.json$/ },
          ],
        },
      },
    },
  },
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  // Puerto fijo: la lista se guarda por dirección, así que no debe cambiar solo.
  server: { port: 3001, strictPort: true },
  preview: { port: 3001, strictPort: true },
});
