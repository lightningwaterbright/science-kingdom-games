/**
 * JSON chapter packs: add a chapter or dossier without writing any code.
 *
 * Text fields of a problem may use
 *   {name}            → the random variable `name`
 *   {=expression}     → a computed value (3 significant figures)
 *   {=expression:4}   → a computed value with 4 significant figures
 * Expressions support + - * / ^ ( ) and sqrt, cbrt, log, ln, exp, abs.
 */
import { displayAnswer } from "@/engine/sigfig";
import { roundSig, type RNG } from "@/engine/rng";
import type { BossStage, Chapter, GeneratedProblem, Line, ProblemTemplate, PuzzleConfig } from "../chapters/types";

export interface JsonVar {
  min?: number;
  max?: number;
  /** significant figures of the generated value (default 3) */
  sig?: number;
  /** choose from a fixed list instead of a range */
  pick?: number[];
}

export interface JsonProblem {
  id: string;
  title: string;
  skill: string;
  difficulty?: number;
  vars?: Record<string, JsonVar>;
  prompt: string;
  givens?: string;
  /** numeric problem: a formula over the variables */
  answer?: string;
  /** multiple-choice problem */
  choices?: string[];
  correct?: number;
  unit?: string;
  sigFigs?: number;
  relTol?: number;
  hints: string[];
  steps: string[];
  trap: string;
}

export type JsonBossStage =
  | { kind: "dialogue"; lines: Line[] }
  | { kind: "problem"; label: string; problem: JsonProblem }
  | { kind: "puzzle"; label: string; puzzle: PuzzleConfig };

export type JsonChapter = Omit<Chapter, "arena" | "boss"> & {
  arena: { intro: Line[]; problems: JsonProblem[] };
  boss: Omit<Chapter["boss"], "stages"> & { stages: JsonBossStage[] };
};

/* ───────── tiny expression evaluator (no eval, no Function) ───────── */

const FUNCS: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  log: Math.log10,
  ln: Math.log,
  exp: Math.exp,
  abs: Math.abs,
};

export function evaluate(source: string, vars: Record<string, number>): number {
  const tokens = source.match(/\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_]\w*|[-+*/^()]|\S/g) ?? [];
  let i = 0;
  const peek = () => tokens[i];
  const take = () => tokens[i++];
  const expect = (t: string) => {
    if (take() !== t) throw new Error(`expected "${t}" in "${source}"`);
  };

  const sum = (): number => {
    let v = product();
    while (peek() === "+" || peek() === "-") v = take() === "+" ? v + product() : v - product();
    return v;
  };
  const product = (): number => {
    let v = unary();
    while (peek() === "*" || peek() === "/") v = take() === "*" ? v * unary() : v / unary();
    return v;
  };
  const unary = (): number => {
    if (peek() === "-") {
      take();
      return -unary();
    }
    const base = atom();
    if (peek() === "^") {
      take();
      return Math.pow(base, unary());
    }
    return base;
  };
  const atom = (): number => {
    const t = take();
    if (t === undefined) throw new Error(`unexpected end of "${source}"`);
    if (t === "(") {
      const v = sum();
      expect(")");
      return v;
    }
    if (/^\d/.test(t)) return Number(t);
    if (Object.hasOwn(FUNCS, t)) {
      expect("(");
      const v = sum();
      expect(")");
      return FUNCS[t](v);
    }
    if (Object.hasOwn(vars, t)) return vars[t];
    throw new Error(`unknown symbol "${t}" in "${source}"`);
  };

  const result = sum();
  if (i !== tokens.length) throw new Error(`unexpected "${peek()}" in "${source}"`);
  return result;
}

function fill(text: string, vars: Record<string, number>): string {
  return text.replace(/\{=([^}:]+)(?::(\d))?\}|\{([A-Za-z_]\w*)\}/g, (match, expr, sig, name) => {
    if (name) return Object.hasOwn(vars, name) ? String(vars[name]) : match;
    return displayAnswer(evaluate(expr, vars), sig ? Number(sig) : 3);
  });
}

export function toTemplate(q: JsonProblem): ProblemTemplate {
  if (q.hints.length !== 3) throw new Error(`${q.id}: exactly 3 hints are required`);
  if (q.answer === undefined && (!q.choices || q.correct === undefined))
    throw new Error(`${q.id}: needs either "answer" or "choices" + "correct"`);

  const difficulty = (q.difficulty === 1 || q.difficulty === 3 ? q.difficulty : 2) as 1 | 2 | 3;
  return {
    id: q.id,
    title: q.title,
    skill: q.skill,
    difficulty,
    make(rng: RNG): GeneratedProblem {
      const vars: Record<string, number> = {};
      for (const [name, v] of Object.entries(q.vars ?? {})) {
        vars[name] = v.pick ? rng.pick(v.pick) : roundSig(rng.float(v.min ?? 1, v.max ?? 10), v.sig ?? 3);
      }
      const titles = ["Tier 1 · conceptual intuition", "Tier 2 · variables & formula setup", "Tier 3 · first step solved for you"];
      const numeric = q.answer !== undefined;
      return {
        id: q.id,
        title: q.title,
        skill: q.skill,
        kind: numeric ? "numeric" : "choice",
        prompt: fill(q.prompt, vars),
        givens: q.givens ? fill(q.givens, vars) : undefined,
        choices: q.choices?.map((c) => fill(c, vars)),
        answer: numeric ? evaluate(q.answer as string, vars) : (q.correct as number),
        unit: q.unit,
        sigFigs: q.sigFigs ?? 3,
        relTol: q.relTol ?? 0.015,
        tiers: q.hints.map((h, i) => ({ title: titles[i], body: fill(h, vars) })) as GeneratedProblem["tiers"],
        steps: q.steps.map((s) => fill(s, vars)),
        trap: fill(q.trap, vars),
      };
    },
  };
}

export function toChapter(json: JsonChapter): Chapter {
  return {
    ...json,
    arena: { intro: json.arena.intro, problems: json.arena.problems.map(toTemplate) },
    boss: {
      ...json.boss,
      stages: json.boss.stages.map(
        (s): BossStage => (s.kind === "problem" ? { kind: "problem", label: s.label, template: toTemplate(s.problem) } : s),
      ),
    },
  };
}
