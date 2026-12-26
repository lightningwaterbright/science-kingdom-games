import type { RNG } from "@/engine/rng";
import { roundSig } from "@/engine/rng";
import type { GeneratedProblem, HintTier, ProblemTemplate, SimId } from "./types";

/** Shared builders so every chapter file reads like chemistry, not boilerplate. */

const TIER_TITLES = [
  "Tier 1 · conceptual intuition",
  "Tier 2 · variables & formula setup",
  "Tier 3 · first step solved for you",
] as const;

export function tiers(bodies: [string, string, string], highlight?: SimId): [HintTier, HintTier, HintTier] {
  return bodies.map((body, i) => ({ title: TIER_TITLES[i], body, highlight })) as [HintTier, HintTier, HintTier];
}

export interface NumSpec {
  prompt: string;
  givens?: string;
  answer: number;
  unit?: string;
  sigFigs?: number;
  relTol?: number;
  tiers: [string, string, string];
  steps: string[];
  trap: string;
  highlight?: SimId;
}

export function numeric(id: string, title: string, skill: string, spec: NumSpec): GeneratedProblem {
  return {
    id,
    title,
    skill,
    kind: "numeric",
    prompt: spec.prompt,
    givens: spec.givens,
    answer: spec.answer,
    unit: spec.unit,
    sigFigs: spec.sigFigs ?? 3,
    relTol: spec.relTol ?? 0.015,
    tiers: tiers(spec.tiers, spec.highlight),
    steps: spec.steps,
    trap: spec.trap,
  };
}

export interface McSpec {
  prompt: string;
  choices: string[];
  answer: number;
  tiers: [string, string, string];
  steps: string[];
  trap: string;
  highlight?: SimId;
}

export function choice(id: string, title: string, skill: string, spec: McSpec): GeneratedProblem {
  return {
    id,
    title,
    skill,
    kind: "choice",
    prompt: spec.prompt,
    choices: spec.choices,
    answer: spec.answer,
    sigFigs: 1,
    relTol: 0,
    tiers: tiers(spec.tiers, spec.highlight),
    steps: spec.steps,
    trap: spec.trap,
  };
}

export function tpl(
  id: string,
  title: string,
  skill: string,
  difficulty: 1 | 2 | 3,
  make: (rng: RNG) => GeneratedProblem,
): ProblemTemplate {
  return { id, title, skill, difficulty, make };
}

/** round a generated value so the data given to the player is itself clean */
export function clean(rng: RNG, min: number, max: number, sig = 3): number {
  return roundSig(rng.float(min, max), sig);
}

export function choiceOf(rng: RNG, arr: readonly string[]): string {
  return arr[Math.floor(rng.next() * arr.length)];
}

/* ── chemistry constants reused by many generators ─────────────────────── */
export const MM: Record<string, number> = {
  H: 1.008, C: 12.01, N: 14.01, O: 16.0, F: 19.0, Na: 22.99, Mg: 24.31, Al: 26.98,
  Si: 28.09, P: 30.97, S: 32.07, Cl: 35.45, K: 39.1, Ca: 40.08, Cr: 52.0, Mn: 54.94,
  Fe: 55.85, Cu: 63.55, Zn: 65.38, Ag: 107.87, Ba: 137.33, Pb: 207.2, I: 126.9, Br: 79.9,
};

export const mm = (parts: [string, number][]): number =>
  Number(parts.reduce((a, [el, n]) => a + MM[el] * n, 0).toFixed(2));

export function sci(v: number, digits = 3): string {
  return v.toExponential(digits - 1).replace("e", " × 10^");
}
