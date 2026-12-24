import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/vera-let-tilgang/",
  build: { outDir: "../docs", emptyOutDir: true },
});
