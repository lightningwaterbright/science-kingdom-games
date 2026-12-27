/**
 * The repository's Pages site is published from the branch root (legacy source,
 * main /), so the two single-file game builds have to live in the tree at
 * /kingdom/ and /materials/. This script copies each app's fresh build there.
 * Run through `npm run site` after changing either game.
 */
import { cp, mkdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const targets = [
  { from: "apps/kingdom/dist", to: "kingdom", app: "Chronos" },
  { from: "apps/materials/dist", to: "materials", app: "Materials Science" },
];

for (const { from, to, app } of targets) {
  const src = path.join(root, from);
  const dest = path.join(root, to);
  try {
    await stat(path.join(src, "index.html"));
  } catch {
    console.error(`✗ ${app}: no build found at ${from} — run its build first (npm run build).`);
    process.exit(1);
  }
  await rm(dest, { recursive: true, force: true });
  await mkdir(dest, { recursive: true });
  await cp(src, dest, { recursive: true });
  console.log(`✓ ${app} → ${to}/index.html`);
}
