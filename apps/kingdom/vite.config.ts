import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Single-file output so the game runs from any sub-path (Pages, file://, an APK webview).
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // the Arena preview proxies through a *.e2b.app host, and Vite 7 blocks unknown hosts by default
  server: { host: true, allowedHosts: true, port: 4173 },
  preview: { host: true, allowedHosts: true, port: 4173 },
});
