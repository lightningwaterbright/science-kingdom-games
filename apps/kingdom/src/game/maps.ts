import type { Line } from "./types";

/* ═══════════════════════════════════════════════════════════════════════════
   ROOM MAPS — every area is a painted tile grid, not a single corridor.
   Rooms are built with a tiny painter (rects, rows, columns, deterministic
   scatter) so the layouts stay exact instead of being counted out by hand.

   Tile legend
     #  wall            .  floor           ,  grating     :  tiled floor
     ~  standing water  =  ledge/platform   b  bench       c  crate
     |  pillar / pipe   o  machine          *  lamp        x  crystal
     ^  rubble          T  terminal (solid) S  save point  E  monster
     D  door / lift     P  spawn
   Everything except the props marked solid is walkable; the door is walkable
   and acts as the exit trigger.
   ═══════════════════════════════════════════════════════════════════════════ */

export const TILE = 18;

export interface Vec {
  x: number;
  y: number;
}

export interface RoomMap {
  id: string;
  w: number;
  h: number;
  rows: string[];
  spawn: Vec;
  save: Vec;
  enemy: Vec;
  /** null in the core: there is nowhere left to go */
  door: Vec | null;
  terminal: Vec | null;
  /** what the terminal prints when you read it */
  terminalLines: Line[];
}

const SOLID = new Set(["#", "=", "b", "c", "|", "o", "*", "x", "^", "T"]);

/** deterministic scatter so a room looks the same on every visit */
function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

class Paint {
  grid: string[][];

  constructor(
    public w: number,
    public h: number,
  ) {
    this.grid = Array.from({ length: h }, () => Array.from({ length: w }, () => "."));
  }

  set(x: number, y: number, ch: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.grid[y][x] = ch;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, ch: string) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, ch);
    return this;
  }

  row(y: number, x1: number, x2: number, ch: string) {
    for (let x = x1; x <= x2; x++) this.set(x, y, ch);
    return this;
  }

  col(x: number, y1: number, y2: number, ch: string) {
    for (let y = y1; y <= y2; y++) this.set(x, y, ch);
    return this;
  }

  /** pattern: a repeating group of characters laid along a row */
  pattern(y: number, x1: number, x2: number, group: string) {
    for (let x = x1; x <= x2; x++) this.set(x, y, group[(x - x1) % group.length]);
    return this;
  }

  border(ch = "#") {
    return this.rect(0, 0, this.w, 1, ch)
      .rect(0, this.h - 1, this.w, 1, ch)
      .rect(0, 0, 1, this.h, ch)
      .rect(this.w - 1, 0, 1, this.h, ch);
  }

  /** sprinkle a non-blocking decal over plain floor inside a region */
  scatter(ch: string, count: number, seed: number, x1: number, y1: number, x2: number, y2: number) {
    const rand = lcg(seed);
    let placed = 0;
    for (let guard = 0; guard < count * 40 && placed < count; guard++) {
      const x = x1 + Math.floor(rand() * (x2 - x1 + 1));
      const y = y1 + Math.floor(rand() * (y2 - y1 + 1));
      if (this.grid[y]?.[x] === ".") {
        this.grid[y][x] = ch;
        placed += 1;
      }
    }
    return this;
  }

  /** grow `blobs` small patches: nicer than single scattered tiles */
  patch(ch: string, blobs: number, size: number, seed: number, x1: number, y1: number, x2: number, y2: number) {
    const rand = lcg(seed);
    for (let b = 0; b < blobs; b++) {
      let x = x1 + Math.floor(rand() * (x2 - x1 + 1));
      let y = y1 + Math.floor(rand() * (y2 - y1 + 1));
      const steps = 1 + Math.floor(rand() * size);
      for (let i = 0; i < steps; i++) {
        if (this.grid[y]?.[x] === ".") this.grid[y][x] = ch;
        if (rand() < 0.5) x += rand() < 0.5 ? 1 : -1;
        else y += rand() < 0.5 ? 1 : -1;
        x = Math.min(x2, Math.max(x1, x));
        y = Math.min(y2, Math.max(y1, y));
      }
    }
    return this;
  }

  rows() {
    return this.grid.map((row) => row.join(""));
  }
}

const W = 36;
const H = 13;

interface Spec {
  paint: (p: Paint) => void;
  spawn: Vec;
  save: Vec;
  enemy: Vec;
  door: Vec | null;
  terminal: Vec | null;
  terminalLines: Line[];
}

function build(id: string, spec: Spec): RoomMap {
  const paint = new Paint(W, H);
  paint.border("#");
  spec.paint(paint);
  paint.set(spec.spawn.x, spec.spawn.y, "P");
  paint.set(spec.save.x, spec.save.y, "S");
  paint.set(spec.enemy.x, spec.enemy.y, "E");
  if (spec.door) paint.set(spec.door.x, spec.door.y, "D");
  if (spec.terminal) paint.set(spec.terminal.x, spec.terminal.y, "T");
  return {
    id,
    w: W,
    h: H,
    rows: paint.rows(),
    spawn: spec.spawn,
    save: spec.save,
    enemy: spec.enemy,
    door: spec.door,
    terminal: spec.terminal,
    terminalLines: spec.terminalLines,
  };
}

/* ── the eleven rooms ─────────────────────────────────────────────────────── */

const basement = build("basement", {
  spawn: { x: 3, y: 6 },
  save: { x: 6, y: 3 },
  enemy: { x: 24, y: 6 },
  door: { x: 35, y: 6 },
  terminal: { x: 6, y: 9 },
  terminalLines: [
    { s: "system", t: "* BASEMENT TERMINAL 3B — sticky note: \"LABEL YOUR UNITS. — the management\"" },
    { s: "narrator", t: "Someone has scratched underneath: a measurement without a unit is a rumour." },
  ],
  paint: (p) => {
    p.row(3, 8, 15, "b");
    p.row(4, 9, 13, "b");
    p.row(9, 7, 12, "b");
    p.set(17, 3, "|").set(17, 9, "|").set(17, 10, "|");
    p.set(27, 3, "^").set(30, 9, "^").set(24, 10, "^").set(21, 4, "^");
    p.set(12, 10, "c").set(13, 10, "c").set(29, 4, "c");
    p.patch("~", 4, 5, 7, 13, 9, 20, 11);
    p.patch(",", 7, 4, 21, 2, 5, 33, 11);
  },
});

const anchor = build("anchor", {
  spawn: { x: 3, y: 8 },
  save: { x: 5, y: 3 },
  enemy: { x: 17, y: 8 },
  door: { x: 35, y: 6 },
  terminal: { x: 6, y: 10 },
  terminalLines: [
    { s: "system", t: "* ANCHOR LOG — cable tension 41 GN. Design safety factor 1.5." },
    { s: "bram", t: "One and a half. That's a person who trusted arithmetic and not much else.", e: "grim" },
  ],
  paint: (p) => {
    // the winch housing at the foot of the cable
    p.rect(19, 1, 4, 3, "o");
    p.set(18, 3, "|").set(23, 3, "|").set(18, 4, "|").set(23, 4, "|");
    p.set(11, 3, "|").set(11, 9, "|").set(31, 3, "|").set(31, 9, "|");
    p.patch(":", 9, 6, 3, 13, 5, 24, 10);
    p.patch("~", 3, 4, 11, 5, 9, 12, 11);
    p.set(28, 4, "^").set(7, 6, "^").set(30, 10, "c");
  },
});

const s1 = build("s1", {
  spawn: { x: 3, y: 6 },
  save: { x: 4, y: 10 },
  enemy: { x: 20, y: 6 },
  door: { x: 35, y: 6 },
  terminal: { x: 6, y: 10 },
  terminalLines: [
    { s: "system", t: "* TEST FRAME 04 — \"Yield strength is where the metal stops pretending.\"" },
    { s: "bram", t: "Every bar in here has a story, and most of them end in a bang.", e: "calm" },
  ],
  paint: (p) => {
    for (let x = 8; x <= 32; x += 3) p.set(x, 3, "o");
    for (let x = 10; x <= 31; x += 3) p.set(x, 9, "o");
    p.set(19, 3, "=").set(20, 3, "=");
    p.patch(",", 8, 4, 5, 2, 5, 33, 11);
    p.patch("~", 2, 3, 17, 24, 5, 30, 7);
  },
});

const s2a = build("s2a", {
  spawn: { x: 3, y: 6 },
  save: { x: 5, y: 10 },
  enemy: { x: 20, y: 6 },
  door: { x: 35, y: 6 },
  terminal: { x: 5, y: 9 },
  terminalLines: [
    { s: "system", t: "* MOLECULAR VIEWER — \"Tetrahedral: 109.5°. Everything else is an opinion.\"" },
    { s: "kira", t: "A molecule is its geometry. Get the shape wrong and the chemistry is somebody else's.", e: "think" },
  ],
  paint: (p) => {
    for (let x = 8; x <= 32; x += 4) p.set(x, 2, "o");
    for (let x = 10; x <= 30; x += 4) p.set(x, 10, "o");
    p.patch(":", 12, 7, 9, 2, 4, 33, 8);
    p.set(26, 4, "^").set(9, 7, "^");
  },
});

const s2b = build("s2b", {
  spawn: { x: 3, y: 6 },
  save: { x: 4, y: 2 },
  enemy: { x: 22, y: 7 },
  door: { x: 35, y: 6 },
  terminal: { x: 5, y: 9 },
  terminalLines: [
    { s: "system", t: "* UNIT CELL ARCHIVE — \"FCC fills 74% of space. The rest is an argument.\"" },
    { s: "bram", t: "Get this wrong on a drawing board and you get it wrong in the metal. The metal remembers.", e: "grim" },
  ],
  paint: (p) => {
    // a face-centred-ish lattice: every crystal is a corner atom, the gaps are the interstices
    for (let x = 8; x <= 32; x += 8) p.set(x, 2, "x").set(x, 7, "x").set(x, 11, "x");
    for (let x = 12; x <= 28; x += 8) p.set(x, 4, "x").set(x, 9, "x");
    p.patch(":", 9, 6, 13, 2, 3, 33, 10);
  },
});

const s3 = build("s3", {
  spawn: { x: 3, y: 6 },
  save: { x: 5, y: 2 },
  enemy: { x: 14, y: 6 },
  door: { x: 35, y: 6 },
  terminal: { x: 4, y: 10 },
  terminalLines: [
    { s: "system", t: "* THERMAL LOG — \"Heat always leaves. Entropy keeps the receipts.\"" },
    { s: "tala", t: "The only question is how fast it leaves, and what it costs on the way out.", e: "calm" },
  ],
  paint: (p) => {
    p.row(4, 6, 20, "=");
    p.row(8, 16, 30, "=");
    p.set(10, 6, "o").set(26, 6, "o").set(32, 10, "o").set(8, 10, "o");
    p.patch("~", 5, 5, 23, 12, 5, 24, 7);
    p.patch(",", 5, 4, 31, 2, 9, 33, 11);
  },
});

const s4 = build("s4", {
  spawn: { x: 3, y: 8 },
  save: { x: 5, y: 2 },
  enemy: { x: 22, y: 8 },
  door: { x: 35, y: 8 },
  terminal: { x: 8, y: 4 },
  terminalLines: [
    { s: "system", t: "* CORROSION WATCH — \"Rust is iron remembering oxygen.\"" },
    { s: "narrator", t: "The pipes overhead drip in a rhythm that is almost a tempo." },
  ],
  paint: (p) => {
    p.col(10, 1, 5, "|").col(20, 1, 4, "|").col(30, 1, 5, "|");
    p.col(15, 8, 11, "|").col(25, 9, 11, "|");
    p.set(7, 10, "^").set(33, 3, "^").set(18, 7, "^");
    p.patch("~", 11, 6, 5, 2, 6, 33, 11);
    p.patch(",", 6, 4, 19, 2, 5, 33, 11);
  },
});

const s5 = build("s5", {
  spawn: { x: 3, y: 6 },
  save: { x: 5, y: 10 },
  enemy: { x: 18, y: 6 },
  door: { x: 35, y: 6 },
  terminal: { x: 6, y: 3 },
  terminalLines: [
    { s: "system", t: "* POLYMER LAB — \"Long chains, short tempers. Tg decides which you get.\"" },
    { s: "kira", t: "Chains get tangled, then they get strong. Nobody planned that. It just happens.", e: "hype" },
  ],
  paint: (p) => {
    p.col(12, 1, 4, "|").col(12, 6, 9, "|");
    p.col(24, 1, 4, "|").col(24, 6, 9, "|");
    p.col(31, 2, 5, "|").col(8, 8, 11, "|");
    p.patch(":", 8, 6, 29, 2, 3, 33, 10);
    p.set(17, 10, "c").set(18, 10, "c").set(20, 2, "^");
  },
});

const s6 = build("s6", {
  spawn: { x: 3, y: 11 },
  save: { x: 4, y: 3 },
  enemy: { x: 20, y: 6 },
  door: { x: 35, y: 6 },
  terminal: { x: 7, y: 8 },
  terminalLines: [
    { s: "system", t: "* RESONANCE CHOIR — \"A standing wave is a note that refuses to move.\"" },
    { s: "narrator", t: "The pillars are tuned. Something in the room is still holding a chord." },
  ],
  paint: (p) => {
    p.rect(14, 3, 13, 7, ":");
    p.set(14, 3, "|").set(20, 2, "|").set(26, 3, "|");
    p.set(14, 9, "|").set(20, 10, "|").set(26, 9, "|");
    p.set(12, 6, "|").set(28, 6, "|");
    p.set(30, 10, "*").set(10, 2, "*");
  },
});

const s7 = build("s7", {
  spawn: { x: 3, y: 9 },
  save: { x: 5, y: 3 },
  enemy: { x: 24, y: 6 },
  door: { x: 35, y: 9 },
  terminal: { x: 7, y: 7 },
  terminalLines: [
    { s: "system", t: "* BREACH REPORT — \"The hydra has seven necks and one shared spine.\"" },
    { s: "bram", t: "Cut a neck and it grows two. Cut the spine and it stops being a story.", e: "grim" },
  ],
  paint: (p) => {
    p.row(2, 6, 10, "=");
    p.row(10, 22, 28, "=");
    p.set(9, 3, "^").set(14, 9, "^").set(24, 3, "^").set(19, 5, "^").set(31, 7, "^").set(28, 11, "^");
    p.patch(",", 10, 5, 37, 2, 4, 33, 11);
    p.patch("~", 4, 4, 41, 10, 6, 30, 11);
  },
});

const core = build("core", {
  spawn: { x: 4, y: 6 },
  save: { x: 6, y: 3 },
  enemy: { x: 26, y: 6 },
  door: null,
  terminal: { x: 8, y: 9 },
  terminalLines: [
    { s: "system", t: "* ARIS TERMINAL — \"Grading is not the same as judging.\"" },
    { s: "narrator", t: "The core is the only room on the station that is perfectly clean. It has been waiting." },
  ],
  paint: (p) => {
    p.row(2, 6, 30, "=");
    p.set(17, 2, ".").set(18, 2, ".");
    p.row(10, 6, 30, "=");
    p.set(17, 10, ".").set(18, 10, ".");
    p.set(10, 5, "*").set(30, 5, "*").set(10, 8, "*").set(30, 8, "*");
    p.patch(":", 12, 6, 43, 2, 4, 33, 8);
  },
});

export const ROOM_MAPS: Record<string, RoomMap> = {
  basement,
  anchor,
  s1,
  s2a,
  s2b,
  s3,
  s4,
  s5,
  s6,
  s7,
  core,
};

export const MAP_MIN_HUE = "#0b0f16";

export function mapFor(roomId: string): RoomMap {
  return ROOM_MAPS[roomId] ?? basement;
}

export function tileAt(map: RoomMap, tx: number, ty: number): string {
  if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return "#";
  return map.rows[ty][tx];
}

export function isSolidTile(ch: string): boolean {
  return SOLID.has(ch);
}

export function isSolidAt(map: RoomMap, wx: number, wy: number): boolean {
  return isSolidTile(tileAt(map, Math.floor(wx / TILE), Math.floor(wy / TILE)));
}

/** centre of a tile in world pixels */
export function tileCentre(v: Vec): { x: number; y: number } {
  return { x: (v.x + 0.5) * TILE, y: (v.y + 0.5) * TILE };
}

/** an axis-aligned box (centre + half-size) is free of solid tiles */
export function boxFree(map: RoomMap, cx: number, cy: number, half: number): boolean {
  const probes = [
    [cx - half, cy - half],
    [cx + half, cy - half],
    [cx - half, cy + half],
    [cx + half, cy + half],
  ];
  return probes.every(([x, y]) => !isSolidAt(map, x, y));
}

export { H as MAP_ROWS, W as MAP_COLS };
