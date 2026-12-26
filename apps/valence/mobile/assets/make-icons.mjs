// Renders launcher icons and splash images from icon.svg into the Android project.
// Run from the project root: node mobile/assets/make-icons.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const res = "android/app/src/main/res";
const svg = readFileSync("mobile/assets/icon.svg");
const BG = "#07090f";
const art = (px) => sharp(svg, { density: 600 }).resize(px, px).png().toBuffer();

const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, k] of Object.entries(densities)) {
  const dir = `${res}/mipmap-${name}`;
  await sharp(await art(108 * k)).toFile(`${dir}/ic_launcher_foreground.png`);
  // legacy (API 24–25) square and round icons: crop the adaptive canvas to its visible 72dp
  const full = Math.round(48 * k * 1.5);
  const inner = 48 * k;
  const crop = Math.round((full - inner) / 2);
  const composed = await sharp({ create: { width: full, height: full, channels: 4, background: BG } })
    .composite([{ input: await art(full) }]).png().toBuffer();
  const square = await sharp(composed).extract({ left: crop, top: crop, width: inner, height: inner }).png().toBuffer();
  const mask = (r) => Buffer.from(`<svg width="${inner}" height="${inner}"><rect width="${inner}" height="${inner}" rx="${r}" fill="#fff"/></svg>`);
  await sharp(square).composite([{ input: mask(inner * 0.18), blend: "dest-in" }]).toFile(`${dir}/ic_launcher.png`);
  await sharp(square).composite([{ input: mask(inner / 2), blend: "dest-in" }]).toFile(`${dir}/ic_launcher_round.png`);
}

for (const folder of readdirSync(res).filter((f) => f.startsWith("drawable"))) {
  const file = path.join(res, folder, "splash.png");
  if (!existsSync(file)) continue;
  const { width, height } = await sharp(readFileSync(file)).metadata();
  const icon = await art(Math.round(Math.min(width, height) * 0.5));
  await sharp({ create: { width, height, channels: 4, background: BG } }).composite([{ input: icon }]).png().toFile(file);
}

// 512px icon for the download page (and a Play Store listing later)
await sharp({ create: { width: 512, height: 512, channels: 4, background: BG } })
  .composite([{ input: await art(512) }]).png().toFile("public/icon-512.png");
console.log("icons and splash written");
