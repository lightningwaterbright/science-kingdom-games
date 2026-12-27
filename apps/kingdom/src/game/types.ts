/* ═══════════════════════════════════════════════════════════════════════════
   CHRONOS — A Tale of Two Phases
   Shared contracts for the overworld, the dialogue engine and the battle loop.
   Everything in the game is data: story rooms, monsters, questions, rewards.
   ═══════════════════════════════════════════════════════════════════════════ */

export type Speaker = "narrator" | "you" | "kira" | "bram" | "tala" | "vex" | "aris" | "enemy" | "system";

export interface Line {
  s: Speaker;
  t: string;
  /** optional emotional pose key used by the portrait renderer */
  e?: "calm" | "hype" | "shock" | "grim" | "smug" | "think" | "sad" | "angry";
}

export type Topic = "chemistry" | "matter" | "structure" | "thermal" | "mechanical" | "failure" | "corrosion" | "meta";

export interface Question {
  id: string;
  topic: Topic;
  difficulty: 1 | 2 | 3;
  prompt: string;
  givens?: string;
  options: string[];
  correct: number;
  /** shown after any answer — the science, in one or two sentences */
  explain: string;
  /** revealed by the SCAN / ACT command */
  hint: string;
}

export type BulletPattern = "rain" | "sides" | "spiral" | "walls" | "homing" | "orbit";

export interface Wave {
  pattern: BulletPattern;
  /** seconds the wave runs */
  duration: number;
  /** bullets spawned per second */
  rate: number;
  speed: number;
  dmg: number;
  /** bullet glyph drawn by the engine */
  glyph?: "ion" | "spark" | "crack" | "rust" | "germ" | "shard";
}

export interface ActOption {
  id: string;
  label: string;
  line: Line[];
  effect: "weaken" | "heal" | "scan" | "mercy" | "info";
  /** percentage points added to the understanding meter */
  mercy?: number;
  /** attack reduction in percent */
  weaken?: number;
}

export interface Enemy {
  id: string;
  name: string;
  role: string;
  sector: string;
  sprite: SpriteKey;
  scale?: number;
  maxHp: number;
  /** base damage of one bullet hit */
  atk: number;
  /** flavour text shown while the monster is being inspected */
  check: string;
  flavor: string[];
  intro: Line[];
  questions: Question[];
  acts: ActOption[];
  /** how much understanding is needed before MERCY opens */
  mercyNeed: number;
  waves: Wave[];
  /** hp fraction that triggers the next dialogue beat */
  phase?: { at: number; line: Line[] };
  spare: { line: Line[]; formula?: string; ally?: string };
  mend: { line: Line[]; formula?: string };
}

export type SpriteKey =
  | "slime"
  | "vex"
  | "golem"
  | "tetra"
  | "lattice"
  | "ohm"
  | "serpent"
  | "polymer"
  | "choir"
  | "hydra"
  | "aris"
  | "arisCore"
  | "kira"
  | "bram"
  | "tala";

export interface Room {
  id: string;
  area: string;
  /** the little title card Undertale prints when you enter */
  card: [string, string];
  intro: Line[];
  save: string;
  enemyId: string;
  outro: Line[];
  hue: string;
}

export interface Progress {
  version: 1;
  room: number;
  hp: number;
  maxHp: number;
  clarity: number;
  spared: string[];
  mended: string[];
  formulas: string[];
  allies: string[];
  /** question ids answered correctly, for the Codex */
  learned: string[];
  seen: string[];
  items: { coffee: number; bandage: number };
  muted: boolean;
  /** 0–1 master volume for music and effects */
  volume: number;
  finished: "none" | "equilibrium" | "teacher" | "flawed";
  startedAt: number;
}
