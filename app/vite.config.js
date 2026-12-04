import { defineConfig } from "vite";

// base "./" lets the built app run from any folder, such as /sprout/ on GitHub Pages.
export default defineConfig({
  base: "./",
  build: { target: "es2020", chunkSizeWarningLimit: 800 },
});
