/* ═══════════════════════════════════════════════════════════════════════════
   E2E — the UI wiring, exercised in jsdom.
   Run with `npm run e2e`. It boots the real App, seeds a save, and checks the
   things a data validator cannot: that the title protects a run, that the HUD
   knows where you are, that MERCY explains itself, that MEND really trades a
   question for clarity and understanding, and that the station map opens.
   ═══════════════════════════════════════════════════════════════════════════ */
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
const { window } = dom;
const g = globalThis as unknown as Record<string, unknown>;
for (const k of ["window", "document", "HTMLElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent", "localStorage", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame"]) {
  const v = k === "window" ? window : (window as unknown as Record<string, unknown>)[k];
  if (v === undefined) continue;
  try { Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); } catch { /* ignore */ }
}
g.self = window;

const React = await import("react");
const { createRoot } = await import("react-dom/client");
const { freshProgress, persistProgress } = await import("../src/game/save");
const { ROOMS } = await import("../src/game/story");
const { ENEMIES } = await import("../src/game/enemies");
const App = (await import("../src/App")).default;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const errors: string[] = [];
const origError = console.error;
// jsdom has no canvas; the bullet box failing to get a 2D context is the harness, not the game
console.error = (...a: unknown[]) => {
  const line = String(a[0]);
  if (line.includes("HTMLCanvasElement's getContext")) return;
  errors.push(line);
  origError(...a);
};
const text = () => (window.document.body.textContent ?? "").replace(/\s+/g, " ");
const has = (sel: string) => Boolean(window.document.querySelector(sel));
const clickText = (needle: string) =>
  Array.from(window.document.querySelectorAll("button")).find((b) => (b.textContent ?? "").toLowerCase().includes(needle.toLowerCase()))?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
const key = (k: string) => window.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true }));
const step = async (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) throw new Error(`failed: ${name}`); };

/* ── 1. the title is honest about the run and protecting it ────────────── */
const seeded = {
  ...freshProgress(),
  room: 3,
  hp: 24,
  clarity: 180,
  spared: ["slime", "vex", "golem"],
  formulas: ["n = m / M", "PV = nRT"],
  learned: ["slime-1", "vex-2"],
  seen: ROOMS.slice(0, 4).flatMap((r) => [r.id, `${r.id}:outro`]),
};
persistProgress(seeded as never);

const root = createRoot(window.document.getElementById("root")!);
root.render(React.createElement(App));
await sleep(250);

await step("title offers the run with its real position", text().includes("CONTINUE") && text().includes("floor 4/11"));
await step("title shows the spared count and formulas", text().includes("3 spared") && text().includes("2 formulas"));

/* mute has to work before a run starts */
const soundBtn = window.document.querySelector(".title-sound") as HTMLElement | null;
await step("title has a sound toggle", Boolean(soundBtn));
soundBtn!.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(150);
const storedAfterMute = JSON.parse(window.localStorage.getItem("chronos-two-phases-v1") ?? "{}");
await step("title mute persists", storedAfterMute.muted === true);
window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "m", bubbles: true }));
await sleep(150);
const storedAfterKey = JSON.parse(window.localStorage.getItem("chronos-two-phases-v1") ?? "{}");
await step("M unmutes from the title too", storedAfterKey.muted === false);

clickText("new game");
await sleep(200);
await step("NEW GAME asks before erasing", has(".howto.confirm") && text().includes("ERASE THE SLATE?"));
await step("the warning names what is lost", text().includes("3 spared") && text().includes("2 lessons"));
await step("erase is not the only button", text().includes("KEEP MY RUN"));

key("Escape");
await sleep(200);
await step("Escape keeps the run", !has(".howto.confirm") && text().includes("CONTINUE"));

clickText("new game");
await sleep(150);
clickText("keep my run");
await sleep(200);
await step("KEEP MY RUN backs out without starting", !has(".howto.confirm") && text().includes("CONTINUE"));

clickText("continue");
await sleep(350);
for (let i = 0; i < 20 && has(".dlg-wrap"); i++) { key("z"); await sleep(60); }
await step("CONTINUE drops you in the saved floor", text().includes("Sector 2") || text().includes("SECTOR 2"));
await step("HUD shows the floor number", has(".hud-floor") && (window.document.querySelector(".hud-floor")?.textContent ?? "").includes("4/11"));

/* ── 2. the battle explains MERCY instead of buzzing ───────────────────── */
const enemyAt = (window.document.querySelector(".map-monster") as HTMLElement).style;
void enemyAt;
key("Tab"); // open the map to confirm overlays still behave around the new HUD
await sleep(150);
await step("station map still opens with the new HUD", has(".station-map"));
key("Escape");
await sleep(120);

/* walk to the monster using the same trick as the field test */
const soul = () => {
  const m = /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec((window.document.querySelector(".soul-walker") as HTMLElement | null)?.style.transform ?? "");
  return m ? { x: Number(m[1]) + 8, y: Number(m[2]) + 8 } : null;
};
const walkTo = async (tx: number, ty: number) => {
  for (let i = 0; i < 200; i++) {
    const c = soul();
    if (!c) return false;
    const dx = tx - c.x, dy = ty - c.y;
    if (Math.hypot(dx, dy) < 13) return true;
    const pick = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "ArrowRight" : "ArrowLeft") : (dy > 0 ? "ArrowDown" : "ArrowUp");
    const before = { x: c.x, y: c.y };
    window.dispatchEvent(new window.KeyboardEvent("keydown", { key: pick, bubbles: true }));
    await sleep(110);
    window.dispatchEvent(new window.KeyboardEvent("keyup", { key: pick, bubbles: true }));
    const now = soul();
    if (now && Math.hypot(now.x - before.x, now.y - before.y) < 1.5) {
      const around = Math.abs(dx) > Math.abs(dy) ? (dy > 0 ? "ArrowDown" : "ArrowUp") : (dx > 0 ? "ArrowRight" : "ArrowLeft");
      window.dispatchEvent(new window.KeyboardEvent("keydown", { key: around, bubbles: true }));
      await sleep(140);
      window.dispatchEvent(new window.KeyboardEvent("keyup", { key: around, bubbles: true }));
    }
  }
  return false;
};
const room = ROOMS[3];
const { ROOM_MAPS } = await import("../src/game/maps");
const map = ROOM_MAPS[room.id];
const target = { x: (map.enemy.x + 0.5) * 18, y: (map.enemy.y + 0.5) * 18 };
await walkTo(target.x, target.y);
for (let i = 0; i < 6 && !window.document.querySelector(".battle"); i++) { key("z"); await sleep(250); }
await step("battle starts", has(".battle"));
for (let i = 0; i < 25 && has(".dlg-wrap"); i++) { key("z"); await sleep(55); }

await step("enemy HUD shows the wave", text().includes("WAVE 1/"));
const mercy = Array.from(window.document.querySelectorAll(".pmenu-item")).find((b) => (b.textContent ?? "").includes("MERCY")) as HTMLElement;
await step("MERCY is selectable from the start", Boolean(mercy) && !mercy.className.includes("off"));
mercy.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(200);
await step("MERCY explains what is missing", text().includes("UNDERSTANDING TO GO"));
await step("MERCY names the verbs and their worth", /MEND answer is worth about \d+/.test(text()) && /ACT is worth up to \d+/.test(text()));
await step("SPARE stays locked until it is earned", Boolean(window.document.querySelector(".pmenu-item.off")));

/* ── 3. the learning loop actually moves the needle ─────────────────────── */
clickText("back");
await sleep(160);
const hpLabel = () => Number(((window.document.querySelector(".bar-hp .bar-label")?.textContent ?? "0/0").split("/")[0] ?? "0").replace(/[^\d.]/g, ""));
const hpBefore = hpLabel();
const menuItem = (label: string) =>
  Array.from(window.document.querySelectorAll(".pmenu-item")).find((b) => (b.textContent ?? "").toUpperCase().includes(label)) as HTMLElement | undefined;
const mended = () => menuItem("MEND")!.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));

const enemy = ENEMIES[room.enemyId];
mended();
await sleep(250);
await step("MEND opens a question", Boolean(window.document.querySelector(".q-prompt")));
const promptText = (window.document.querySelector(".q-prompt")?.textContent ?? "").trim();
const question = enemy.questions.find((qq) => qq.prompt.trim() === promptText);
await step("the question comes from the monster's pool", Boolean(question));
const correctLabel = question!.options[question!.correct];
const correctButton = Array.from(window.document.querySelectorAll(".pmenu-item")).find((b) => (b.querySelector(".pmenu-label")?.textContent ?? "") === correctLabel) as HTMLElement;
await step("the right answer is on screen", Boolean(correctButton), correctLabel);
correctButton.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(300);
await step("a correct answer reports the science", text().toLowerCase().includes("correct"));
key("z"); // finish the typewriter
await sleep(140);
await step("the explanation matches the question", text().includes(question!.explain.slice(0, 20)));
for (let i = 0; i < 6 && has(".dlg-wrap"); i++) { key("z"); await sleep(60); }
const hpAfter = hpLabel();
await step(`the monster lost clarity (${hpBefore} → ${hpAfter})`, hpAfter < hpBefore);
const insightAfter = (window.document.querySelector(".bar-insight .bar-label")?.textContent ?? "").toLowerCase();
await step(`understanding rose (${insightAfter.trim()})`, /\d/.test(insightAfter) && !insightAfter.includes("0%"));

console.log(`   (room ${room.id} · ${enemy.name} · mercyNeed ${enemy.mercyNeed})`);

/* ── 4. a finished run: the ending names names, and the prologue is skippable ── */
root.unmount();
window.localStorage.clear();
persistProgress({
  ...freshProgress(),
  room: 10,
  finished: "teacher",
  spared: ["slime", "vex"],
  mended: ["golem"],
  formulas: ["sigfig", "thermo"],
  learned: ["slime-1"],
  seen: ROOMS.map((r) => r.id),
} as never);
const root2 = createRoot(window.document.getElementById("root")!);
root2.render(React.createElement(App));
await sleep(300);
await step("a finished run offers its ending", text().includes("SEE THE ENDING"));
clickText("see the ending");
await sleep(400);
await step("the ending names who walked out with you", text().includes("WALKED OUT WITH YOU") && text().includes("Vex, reluctant chemist"));
await step("the ending names what was left in pieces", text().includes("LEFT IN PIECES") && text().includes("MARTENS"));

clickText("play again");
await sleep(350);
await step("PLAY AGAIN starts the prologue", text().includes("SKIP INTRO"));
key("x");
await sleep(300);
await step("X skips the prologue straight into the basement", has(".map-viewport") && (window.document.querySelector(".hud-floor")?.textContent ?? "").includes("1/11"));
const freshRun = JSON.parse(window.localStorage.getItem("chronos-two-phases-v1") ?? "{}");
await step("the slate really was erased", Array.isArray(freshRun.spared) && freshRun.spared.length === 0 && freshRun.room === 0);

console.log(`console errors: ${errors.length}`);
if (errors.length) throw new Error(errors.join(" | "));
console.log("POLISH OK");
root.unmount();
process.exit(0);
