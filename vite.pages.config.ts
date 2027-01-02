import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-expect-error JS plugin alongside the TS vite config
import { classDietPlugin } from "./scripts/class-diet-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { blurbExtractPlugin } from "./scripts/blurb-extract-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { textExtractPlugin } from "./scripts/text-extract-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { threeDietPlugin } from "./scripts/three-diet-plugin.mjs";

const BASE = "/kronmark/";

function rewriteGameAssetPaths(): Plugin {
  return {
    name: "kronmark-pages-asset-base",
    transform(code, id) {
      if (!/\.(tsx?|jsx?)$/.test(id) || id.includes("node_modules")) return null;
      if (!code.includes("/game/")) return null;
      return code
        .replaceAll('"/game/', `"${BASE}game/`)
        .replaceAll("'/game/", `'${BASE}game/`)
        .replaceAll("`/game/", `\`${BASE}game/`);
    },
  };
}

export default defineConfig({
  base: BASE,
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
  plugins: [threeDietPlugin(), rewriteGameAssetPaths(), tailwindcss(), viteReact(), textExtractPlugin(), classDietPlugin(), blurbExtractPlugin()],
  build: {
    outDir: "dist-pages",
    // Der Ersatz für sehr alte Browser kostet Platz, alle Zielgeräte laden Module selbst vor.
    modulePreload: { polyfill: false },
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(import.meta.dirname, "pages.html"),
    },
  },
});
