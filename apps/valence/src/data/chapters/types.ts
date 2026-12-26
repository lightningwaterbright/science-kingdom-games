import type { RNG } from "@/engine/rng";

/* ══════════════════════════════════════════════════════════════════════════
   PROJECT: VALENCE — unified chapter schema
   Every chapter of Chang & Overby (15th Intl. Ed.) is described by this
   single typed contract. Arcs II–V drop in as data; the engine never changes.
   ══════════════════════════════════════════════════════════════════════════ */

export type ArcId = 1 | 2 | 3 | 4 | 5;

export interface Arc {
  id: ArcId;
  name: string;
  tagline: string;
  chapters: number[];
  color: string;
  settlement: string;
}

export type SpeakerId = "kira" | "bram" | "tala" | "vex" | "narrator" | "you" | "codex";
export type Emotion = "calm" | "hype" | "shock" | "smug" | "grim" | "think" | "angry";

export interface Line {
  s: SpeakerId;
  t: string;
  e?: Emotion;
}

/* ───────────────────────── simulation engine contract ───────────────────── */

export type SimId =
  | "bench"
  | "crt"
  | "rutherford"
  | "millikan"
  | "vessel"
  | "precip"
  | "titration"
  | "plot"
  | "orbital"
  | "bond"
  | "vsepr"
  | "lattice"
  | "gas"
  | "reactor"
  | "cell"
  | "nuclear"
  | "band"
  | "macro"
  | "trends";

/**
 * Canonical discovery-goal identifiers. Sims fire `onGoal(id)` the instant the
 * player physically produces the phenomenon, so objectives can never drift out
 * of sync with the animation code.
 */
export const SIM_GOALS: Record<SimId, readonly [string, string, string]> = {
  bench: ["bench.density", "bench.convert", "bench.sigfig"],
  crt: ["crt.deflect", "crt.ratio", "crt.particle"],
  rutherford: ["ruth.pudding", "ruth.nucleus", "ruth.backscatter"],
  millikan: ["mill.balance", "mill.quantize", "mill.charge"],
  vessel: ["vessel.limiting", "vessel.excess", "vessel.yield"],
  precip: ["precip.dissolve", "precip.solid", "precip.netionic"],
  titration: ["titr.equivalence", "titr.indicator", "titr.molarity"],
  plot: ["plot.cursor", "plot.region", "plot.slope"],
  orbital: ["orb.jump", "orb.cloud", "orb.pauli"],
  bond: ["bond.well", "bond.ionic", "bond.delocalize"],
  vsepr: ["vsepr.arrange", "vsepr.squeeze", "vsepr.dipole"],
  lattice: ["lat.cell", "lat.packing", "lat.bragg"],
  gas: ["gas.speed", "gas.bonds", "gas.phase"],
  reactor: ["rxn.ea", "rxn.catalyst", "rxn.shift"],
  cell: ["cell.flow", "cell.bridge", "cell.potential"],
  nuclear: ["nuc.decay", "nuc.chain", "nuc.deflect"],
  band: ["band.gap", "band.dope", "band.led"],
  macro: ["macro.chain", "macro.fold", "macro.pair"],
  trends: ["trends.radius", "trends.ie", "trends.shield"],
};

export interface SimRef {
  id: SimId;
  /** variant string understood by the sim (e.g. "phase-diagram", "emission") */
  variant?: string;
  title: string;
  why: string;
  /** god-mode slider overrides for the Observatory */
  preset?: Record<string, number | boolean | string>;
}

export interface Objective {
  id: string;
  text: string;
  sim: SimId;
}

/* ───────────────────────── problems & 3-tier hints ──────────────────────── */

export interface HintTier {
  title: string;
  body: string;
  /** sim whose relevant region flashes when this tier is revealed */
  highlight?: SimId;
}

export interface GeneratedProblem {
  id: string;
  title: string;
  skill: string;
  kind: "numeric" | "choice";
  prompt: string;
  /** optional given-values block rendered in mono above the prompt */
  givens?: string;
  choices?: string[];
  /** numeric expected value, or index for choice problems */
  answer: number;
  unit?: string;
  sigFigs?: number;
  relTol?: number;
  tiers: [HintTier, HintTier, HintTier];
  steps: string[];
  trap: string;
}

export interface ProblemTemplate {
  id: string;
  title: string;
  skill: string;
  difficulty: 1 | 2 | 3;
  make(rng: RNG): GeneratedProblem;
}

/* ───────────────────────── crafting / synthesis puzzles ─────────────────── */

export interface BalancePuzzle {
  kind: "balance";
  brief: string;
  /** species in order, grouped left (reactants) then right (products) */
  species: string[];
  split: number;
  /** smallest whole-number coefficients, same order as species */
  solution: number[];
  trap: string;
}

export interface NamingPuzzle {
  kind: "naming";
  brief: string;
  items: { formula: string; name: string; rule: string }[];
  trap: string;
}

export interface TitratePuzzle {
  kind: "titrate";
  brief: string;
  analyte: { formula: string; name: string; molarity: number; volumeMl: number; protons: number };
  titrant: { formula: string; name: string; molarity: number; protons: number };
  indicator: { name: string; range: string; colorAcid: string; colorBase: string };
  trap: string;
}

export interface StoichPuzzle {
  kind: "stoich";
  brief: string;
  equation: string;
  coefficients: number[];
  species: { formula: string; molarMass: number }[];
  /** masses in grams available to the player */
  available: number[];
  askedProduct: number;
  trap: string;
}

export interface SigfigPuzzle {
  kind: "sigfig";
  brief: string;
  items: { raw: string; op: "count" | "round"; sigFigs?: number; expected: string; rule: string }[];
  trap: string;
}

export interface LewisPuzzle {
  kind: "lewis";
  brief: string;
  molecule: string;
  valenceElectrons: number;
  domains: number;
  lonePairs: number;
  geometry: string;
  hybridization: string;
  polar: boolean;
  trap: string;
}

export interface SequencePuzzle {
  kind: "sequence";
  brief: string;
  steps: string[];
  shuffled: string[];
  trap: string;
}

export interface RedoxPuzzle {
  kind: "redox";
  brief: string;
  medium: "acidic" | "basic";
  unbalanced: string;
  halfOx: string;
  halfRed: string;
  balanced: string;
  coefficients: { species: string[]; split: number; solution: number[] };
  trap: string;
}

export type PuzzleConfig =
  | BalancePuzzle
  | NamingPuzzle
  | TitratePuzzle
  | StoichPuzzle
  | SigfigPuzzle
  | LewisPuzzle
  | SequencePuzzle
  | RedoxPuzzle;

/* ───────────────────────── boss breakthrough ────────────────────────────── */

export type BossStage =
  | { kind: "dialogue"; lines: Line[] }
  | { kind: "problem"; template: ProblemTemplate; label: string }
  | { kind: "puzzle"; puzzle: PuzzleConfig; label: string };

export interface BossConfig {
  title: string;
  mystery: string;
  intro: Line[];
  stages: BossStage[];
  outro: Line[];
  reward: string;
}

/* ───────────────────────── chapter ──────────────────────────────────────── */

export interface Invention {
  name: string;
  icon: string;
  desc: string;
}

export interface Chapter {
  id: number;
  arc: ArcId;
  title: string;
  subtitle: string;
  crisis: string;
  invention: Invention;
  prerequisites: number[];
  elementBadges: string[];
  sections: string[];
  equations: { eq: string; name: string; note: string }[];
  vocab: { term: string; def: string }[];
  traps: string[];
  coldOpen: Line[];
  discovery: { intro: Line[]; sims: SimRef[]; objectives: Objective[] };
  crafting: { intro: Line[]; puzzle: PuzzleConfig };
  arena: { intro: Line[]; problems: ProblemTemplate[] };
  boss: BossConfig;
}

/* ───────────────────────── persistence ──────────────────────────────────── */

export interface ChapterProgress {
  chapterId: number;
  completed: boolean;
  bossBeaten: boolean;
  stars: number;
  masteryPct: number;
  discoveries: Record<string, boolean>;
  attempts: number;
  correct: number;
  lastPlayed: number | null;
}

export interface Settings {
  haptics: boolean;
  muted: boolean;
  strictSigFigs: boolean;
  storyMode: boolean;
  reducedFx: boolean;
}

export interface GameState {
  version: number;
  codename: string;
  createdAt: number;
  updatedAt: number;
  xp: number;
  badges: string[];
  chapters: Record<number, ChapterProgress>;
  settings: Settings;
  streak: { days: number; lastDay: string | null };
  inventions: string[];
  reviewedIds: string[];
  /** mid-chapter resume points, keyed by chapter id */
  checkpoints: Record<number, Checkpoint>;
}

export interface ArenaSnapshot {
  idx: number;
  variants: number[];
  attempts: Record<number, number>;
  solved: Record<number, boolean>;
  firstTry: Record<number, boolean>;
}

export interface Checkpoint {
  beat: "cold" | "discovery" | "crafting" | "arena" | "boss";
  seed: number;
  discoveries: Record<string, boolean>;
  craftTries: number;
  arenaSnapshot?: ArenaSnapshot;
  arena?: { attempted: number; correct: number; firstTryCorrect: number; masteryPct: number; solvedIds: string[] };
  bossStage: number;
  bossIntroSeen: boolean;
  bossSolved: Record<number, boolean>;
}

export const ARCS: Arc[] = [
  {
    id: 1,
    name: "ARC I — THE STONE LAB",
    tagline: "Foundations & Survival · mud, charcoal and the first clean water",
    chapters: [1, 2, 3, 4],
    color: "#d08b52",
    settlement: "Stone Crucible & Aqueduct",
  },
  {
    id: 2,
    name: "ARC II — THE BREATH OF ENGINES",
    tagline: "Pressure & Energy · diving bells, boilers and flares",
    chapters: [5, 6],
    color: "#37cdf2",
    settlement: "Voltaic Grid & Ammonia Tower",
  },
  {
    id: 3,
    name: "ARC III — THE QUANTUM LENS",
    tagline: "Why atoms actually bond · spectrometers, ceramics, buckyballs",
    chapters: [7, 8, 9, 10, 11],
    color: "#b6f24c",
    settlement: "Radio Mast & Silicon Foundry",
  },
  {
    id: 4,
    name: "ARC IV — THE INDUSTRIAL ASCENT",
    tagline: "Scale, speed, balance & power · Haber-Bosch to electrolysis",
    chapters: [12, 13, 14, 15, 16, 17, 18],
    color: "#ff8a4c",
    settlement: "Haber Tower & Power Spine",
  },
  {
    id: 5,
    name: "ARC V — THE MODERN FRONTIER",
    tagline: "Atoms, atmosphere, metals & life · fusion to the DNA vault",
    chapters: [19, 20, 21, 22, 23, 24, 25],
    color: "#ff4d6d",
    settlement: "Biotech Dome & Fusion Ring",
  },
];
