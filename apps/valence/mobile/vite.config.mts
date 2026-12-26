import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

// Static, fully offline bundle of the game for the Android WebView.
export default defineConfig({
  root,
  base: "./",
  resolve: { alias: { "@": path.resolve(root, "../src") } },
  css: { postcss: path.resolve(root, "..") },
  esbuild: { jsx: "automatic" },
  build: { outDir: "dist", emptyOutDir: true, target: "chrome111", chunkSizeWarningLimit: 2000 },
});
