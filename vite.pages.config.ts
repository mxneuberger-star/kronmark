import { resolve } from "node:path";
import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = import.meta.dirname;

export default defineConfig({
  root: resolve(rootDir, "pages"),
  base: "./",
  publicDir: resolve(rootDir, "public"),
  resolve: {
    alias: {
      "@": resolve(rootDir, "src"),
    },
  },
  plugins: [tailwindcss(), viteReact()],
  build: {
    outDir: resolve(rootDir, "dist-pages"),
    emptyOutDir: true,
  },
});
