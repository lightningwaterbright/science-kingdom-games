/* ═══════════════════════════════════════════════════════════════════════════
   VERIFY — the checks that keep the game honest.
   Run with `npm run verify` (esbuild bundles this, node executes it). No test
   framework, no browser: just the invariants that break silently otherwise.
   ═══════════════════════════════════════════════════════════════════════════ */
import { ROOM_MAPS, isSolidTile, type RoomMap } from "../src/game/maps";
import { ROOMS, ENDINGS, INTRO } from "../src/game/story";
import { ENEMIES } from "../src/game/enemies";
import { ALL_QUESTIONS } from "../src/game/questions";
import { FORMULAS, ELEMENTS } from "../src/game/refdata";
import { SONGS } from "../src/game/songs";

const failures: string[] = [];
const notes: string[] = [];
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
  return ok;
};

/* ── levels ───────────────────────────────────────────────────────────────── */
function reachable(map: RoomMap) {
  const seen = new Set<string>();
  const queue = [[map.spawn.x, map.spawn.y]];
  seen.add(`${map.spawn.x},${map.spawn.y}`);
  while (queue.length) {
    const [x, y] = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
      if (isSolidTile(map.rows[ny][nx])) continue;
      seen.add(key);
      queue.push([nx, ny]);
    }
  }
  return seen;
}
const beside = (seen: Set<string>, v: { x: number; y: number }) =>
  [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${v.x + dx},${v.y + dy}`));

for (const room of ROOMS) {
  const map = ROOM_MAPS[room.id] ?? null;
  if (!check(`map exists: ${room.id}`, Boolean(map))) continue;
  const m = map!;
  check(`map shape: ${room.id}`, m.rows.length === m.h && m.rows.every((r) => r.length === m.w), `${m.rows.length}×${m.rows[0]?.length}`);
  check(`spawn is clear: ${room.id}`, !isSolidTile(m.rows[m.spawn.y][m.spawn.x]));
  check(`monster marker intact: ${room.id}`, m.rows[m.enemy.y][m.enemy.x] === "E");
  const seen = reachable(m);
  check(`save reachable: ${room.id}`, beside(seen, m.save));
  check(`monster reachable: ${room.id}`, beside(seen, m.enemy));
  check(`terminal reachable: ${room.id}`, !m.terminal || beside(seen, m.terminal));
  check(`exit reachable: ${room.id}`, !m.door || beside(seen, m.door));
  check(`the core has no exit: ${room.id}`, (room.id === "core") === (m.door === null));
  check(`terminal has copy: ${room.id}`, m.terminalLines.length > 0);
  check(`room references a real monster: ${room.id}`, Boolean(ENEMIES[room.enemyId]));
  check(`room has a save line: ${room.id}`, room.save.trim().length > 20);
}

/* ── score ────────────────────────────────────────────────────────────────── */
const NOTE = /^([A-G])([#b]?)(-?\d)$/;
const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
for (const [mood, song] of Object.entries(SONGS)) {
  check(`cue has voices: ${mood}`, song.tracks.length >= 2);
  check(`cue tempo sane: ${mood}`, song.bpm >= 40 && song.bpm <= 200, String(song.bpm));
  for (const [i, track] of song.tracks.entries()) {
    const tokens = track.steps.split(/\s+/).filter((t) => t && t !== "|");
    check(`cue ${mood} track ${i} is not empty`, tokens.length > 0);
    check(`cue ${mood} track ${i} has an even grid`, tokens.length % 2 === 0, `${tokens.length} steps`);
    let previous: "none" | "note" | "rest" | "drum" = "none";
    for (const token of tokens) {
      if (token === ".") previous = "rest";
      else if (token === "-") {
        check(`cue ${mood} track ${i} ties only hold notes`, previous === "note" || previous === "rest", token);
        previous = "rest";
      } else if (token === "k" || token === "s" || token === "h") {
        check(`cue ${mood} track ${i} drums live on noise`, track.wave === "noise");
        previous = "drum";
      } else {
        const m = NOTE.exec(token);
        check(`cue ${mood} track ${i} token "${token}" is a note`, Boolean(m));
        if (m) {
          const midi = (Number(m[3]) + 1) * 12 + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
          check(`cue ${mood} track ${i} note in range`, midi >= 24 && midi <= 96, token);
        }
        check(`cue ${mood} track ${i} pitched track`, track.wave !== "noise");
        previous = "note";
      }
    }
  }
}

/* ── monsters ─────────────────────────────────────────────────────────────── */
const formulaIds = new Set(FORMULAS.map((f) => f.id));
const allQuestionIds = new Set<string>();
for (const [id, enemy] of Object.entries(ENEMIES)) {
  check(`monster has hp: ${id}`, enemy.maxHp > 0);
  check(`monster has waves: ${id}`, enemy.waves.length > 0);
  check(`monster can be understood: ${id}`, enemy.mercyNeed > 0 && enemy.mercyNeed <= 100);
  check(`monster has intro: ${id}`, enemy.intro.length > 0);
  check(`monster has spare and mend text: ${id}`, enemy.spare.line.length > 0 && enemy.mend.line.length > 0);
  check(`spare formula exists in the formularium: ${id}`, !enemy.spare.formula || formulaIds.has(enemy.spare.formula), enemy.spare.formula ?? "");
  check(`mend formula exists in the formularium: ${id}`, !enemy.mend.formula || formulaIds.has(enemy.mend.formula), enemy.mend.formula ?? "");
  check(`monster teaches something: ${id}`, Boolean(enemy.spare.formula || enemy.mend.formula));
  check(`monster has questions: ${id}`, enemy.questions.length >= 3, String(enemy.questions.length));
  check(`monster has acts: ${id}`, enemy.acts.length >= 2);
  const actIds = new Set(enemy.acts.map((a) => a.id));
  check(`act ids are unique: ${id}`, actIds.size === enemy.acts.length);
  const reachableMercy = enemy.acts.reduce((sum, a) => sum + (a.mercy ?? 0), 0);
  check(`mercy is reachable without perfect play: ${id}`, reachableMercy >= enemy.mercyNeed * 0.3, `${reachableMercy} from ACTs vs ${enemy.mercyNeed} needed`);
  if (enemy.phase) check(`phase trigger is a fraction: ${id}`, enemy.phase.at > 0 && enemy.phase.at < 1);
  for (const q of enemy.questions) check(`monster question belongs to the pool: ${id}`, ALL_QUESTIONS.includes(q));
}

/* ── questions ────────────────────────────────────────────────────────────── */
for (const q of ALL_QUESTIONS) {
  check(`question id is unique: ${q.id}`, !allQuestionIds.has(q.id));
  allQuestionIds.add(q.id);
  check(`question has options: ${q.id}`, q.options.length >= 2);
  check(`correct index in range: ${q.id}`, q.correct >= 0 && q.correct < q.options.length, String(q.correct));
  check(`options are distinct: ${q.id}`, new Set(q.options).size === q.options.length);
  check(`question has an explanation: ${q.id}`, q.explain.trim().length > 30);
  check(`question has a hint: ${q.id}`, q.hint.trim().length > 10);
  check(`question prompt is not empty: ${q.id}`, q.prompt.trim().length > 0);
}

/* ── text & data ──────────────────────────────────────────────────────────── */
check(`intro has beats`, INTRO.length > 0);
for (const [key, ending] of Object.entries(ENDINGS)) {
  check(`ending "${key}" has lines`, ending.lines.length > 0);
  check(`ending "${key}" has a title`, ending.title.trim().length > 0);
}
check(`formularium is populated`, FORMULAS.length >= 25, String(FORMULAS.length));
check(`periodic shelf is populated`, ELEMENTS.length >= 20, String(ELEMENTS.length));
const dupFormula = FORMULAS.length !== new Set(FORMULAS.map((f) => f.id)).size;
check("formula ids are unique", !dupFormula);


/* ── the engine, driven through a stub audio graph ────────────────────────── */
const started: string[] = [];
const param = () => {
  const p: Record<string, unknown> = { value: 0 };
  for (const f of ["setValueAtTime", "exponentialRampToValueAtTime", "linearRampToValueAtTime", "setTargetAtTime"]) p[f] = () => p;
  return p;
};
const node = (kind: string) => ({
  connect: () => undefined,
  start: () => started.push(kind),
  stop: () => undefined,
  type: "sine",
  buffer: null,
  Q: param(),
  frequency: param(),
  detune: param(),
  gain: param(),
  setPeriodicWave: () => undefined,
});
class FakeCtx {
  currentTime = 0;
  sampleRate = 44100;
  state = "running";
  destination = node("dest");
  createGain() { return node("gain"); }
  createOscillator() { return node("osc"); }
  createBiquadFilter() { return node("filter"); }
  createBufferSource() { return node("noise"); }
  createBuffer(_c: number, length: number) { return { getChannelData: () => new Float32Array(length) }; }
  createPeriodicWave() { return {}; }
  resume() { return Promise.resolve(); }
}
(globalThis as unknown as { window: unknown }).window = {
  AudioContext: FakeCtx,
  setInterval: (fn: () => void, ms: number) => setInterval(fn, ms),
  setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
  clearInterval: (id: number) => clearInterval(id),
  clearTimeout: (id: number) => clearTimeout(id),
};

const { audio } = await import("../src/game/audio");
type Engine = {
  ctx: FakeCtx | null;
  startScheduler: (mood: keyof typeof SONGS) => void;
  stopMusic: () => void;
  tick: () => void;
  setIntensity: (v: number) => void;
};
audio.unlock();
const engine = audio as unknown as Engine;
check("engine opened an audio context", Boolean(engine.ctx));
engine.setIntensity(0.7);
for (const mood of Object.keys(SONGS) as (keyof typeof SONGS)[]) {
  started.length = 0;
  engine.startScheduler(mood);
  for (let i = 0; i < 16 && engine.ctx; i++) {
    engine.ctx.currentTime += 0.08;
    engine.tick();
  }
  engine.stopMusic();
  // sparse cues (the basement, the endings, the choir) are meant to be quiet
  check(`cue schedules notes: ${mood}`, started.length >= 2, `${started.length} voices in 1.3s`);
}
audio.play("hit");
audio.play("mercy");
audio.play("lowhp");
audio.setVolume(0.5);
audio.setMuted(true);
audio.setMuted(false);

/* ── report ───────────────────────────────────────────────────────────────── */
notes.push(`${ROOMS.length} floors · ${Object.keys(ENEMIES).length} monsters · ${ALL_QUESTIONS.length} questions · ${FORMULAS.length} formulas`);
notes.push(`${Object.keys(SONGS).length} cues · ${Object.keys(ROOM_MAPS).length} room maps`);
notes.push(`${Object.keys(SONGS).length} cues schedule real voices`);
console.log(notes.map((n) => `· ${n}`).join("\n"));

if (failures.length) {
  console.error(`\n${failures.length} problem${failures.length === 1 ? "" : "s"}:`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log("\n✓ all invariants hold");
