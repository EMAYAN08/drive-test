import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function pagesAssets() {
  return {
    name: "pages-assets",
    closeBundle() {
      const docs = resolve(import.meta.dirname, "docs");
      mkdirSync(docs, { recursive: true });
      writeFileSync(resolve(docs, ".nojekyll"), "");
      for (const asset of ["favicon.svg", "hero-atlas.jpg", "hero-ontario.jpg"]) {
        const src = resolve(import.meta.dirname, "public", asset);
        if (existsSync(src)) {
          copyFileSync(src, resolve(docs, asset));
        }
      }
    },
  };
}

export default defineConfig({
  root: resolve(import.meta.dirname, "pages-src"),
  publicDir: resolve(import.meta.dirname, "public"),
  base: "/drive-test/",
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
  plugins: [react(), tailwindcss(), pagesAssets()],
  build: {
    outDir: resolve(import.meta.dirname, "docs"),
    emptyOutDir: true,
  },
});
