import { RNG } from "@/engine/rng";
import { CHAPTERS } from "@/data/chapters";
import { SIM_META } from "@/data/sims";
import { ELEMENTS } from "@/data/elements";
import { THERMO, KSP, REDUCTION_POTENTIALS, ACIDS, BASES } from "@/data/codex";
import { molarMass } from "@/engine/formula";
import { countSigFigs } from "@/engine/sigfig";
import type { Chapter, GeneratedProblem, PuzzleConfig } from "@/data/chapters/types";
import { toChapter, type JsonChapter } from "@/data/packs/loader";
import examplePack from "@/data/packs/example-chapter.json";

export const dynamic = "force-dynamic";

interface Issue {
  where: string;
  problem: string;
}

/** Validate a generated problem for mathematical and structural sanity. */
function auditProblem(where: string, p: GeneratedProblem, issues: Issue[]) {
  if (p.kind === "numeric") {
    if (!isFinite(p.answer)) issues.push({ where, problem: `answer is not finite (${p.answer})` });
    const dimensionlessOk = p.answer === 0 || !p.unit;
    if (p.answer === 0 && !/bond order|unpaired|released|net|ΔG|zero/i.test(p.prompt + p.trap + p.title))
      issues.push({ where, problem: "answer is exactly zero with no explanation in the prompt" });
    void dimensionlessOk;
    if (p.sigFigs !== undefined && (p.sigFigs < 1 || p.sigFigs > 8)) issues.push({ where, problem: `sigFigs out of range: ${p.sigFigs}` });
  } else {
    if (!p.choices || p.choices.length < 3) issues.push({ where, problem: "choice problem needs at least 3 options" });
    else {
      if (p.answer < 0 || p.answer >= p.choices.length) issues.push({ where, problem: `answer index ${p.answer} out of range` });
      const unique = new Set(p.choices);
      if (unique.size !== p.choices.length) issues.push({ where, problem: "duplicate choices" });
    }
  }
  if (p.tiers.length !== 3) issues.push({ where, problem: "hint ladder must have exactly 3 tiers" });
  p.tiers.forEach((t, i) => {
    if (!t.body || t.body.length < 12) issues.push({ where, problem: `tier ${i + 1} hint is too short` });
    if (/\bTODO\b|coming soon|Answer A\/B\/C/i.test(t.body)) issues.push({ where, problem: `tier ${i + 1} contains placeholder text` });
  });
  if (!p.steps.length) issues.push({ where, problem: "no worked solution steps" });
  if (!p.trap || p.trap.length < 20) issues.push({ where, problem: "missing hot-spot trap" });
  if (!p.prompt || p.prompt.length < 30) issues.push({ where, problem: "prompt too short" });
  if (/\bTODO\b|coming soon|Answer A\/B\/C/i.test(p.prompt)) issues.push({ where, problem: "prompt contains placeholder text" });
}

function auditPuzzle(where: string, pz: PuzzleConfig, issues: Issue[]) {
  switch (pz.kind) {
    case "balance":
      if (pz.species.length !== pz.solution.length) issues.push({ where, problem: "balance: species/solution length mismatch" });
      if (pz.split < 1 || pz.split >= pz.species.length) issues.push({ where, problem: "balance: split index out of range" });
      break;
    case "redox":
      if (pz.coefficients.species.length !== pz.coefficients.solution.length)
        issues.push({ where, problem: "redox: species/solution length mismatch" });
      break;
    case "sequence":
      if (pz.steps.length !== pz.shuffled.length) issues.push({ where, problem: "sequence: step count mismatch" });
      else {
        const a = [...pz.steps].sort().join("|");
        const b = [...pz.shuffled].sort().join("|");
        if (a !== b) issues.push({ where, problem: "sequence: shuffled list is not a permutation of steps" });
        if (pz.steps.every((s, i) => s === pz.shuffled[i])) issues.push({ where, problem: "sequence: shuffled list is already in order" });
      }
      break;
    case "naming":
      if (pz.items.length < 4) issues.push({ where, problem: "naming: too few cards" });
      pz.items.forEach((it) => {
        if (!it.name || !it.rule) issues.push({ where, problem: `naming: incomplete card ${it.formula}` });
      });
      break;
    case "titrate": {
      const eq = (pz.analyte.molarity * pz.analyte.volumeMl * pz.analyte.protons) / pz.titrant.molarity;
      if (!isFinite(eq) || eq <= 0 || eq > 200) issues.push({ where, problem: `titrate: implausible equivalence volume ${eq}` });
      break;
    }
    case "stoich": {
      const n = pz.species.map((s, i) => (pz.available[i] !== undefined ? pz.available[i] / s.molarMass : Infinity));
      const xi = n.map((v, i) => (v === Infinity ? Infinity : v / pz.coefficients[i]));
      const finite = xi.filter((v) => v !== Infinity);
      if (!finite.length) issues.push({ where, problem: "stoich: no limiting reactant determinable" });
      break;
    }
    case "sigfig":
      pz.items.forEach((it) => {
        if (it.op === "round" && !it.sigFigs) issues.push({ where, problem: `sigfig: rounding item without sigFigs (${it.raw})` });
        if (!it.expected) issues.push({ where, problem: `sigfig: missing expected value for ${it.raw}` });
      });
      break;
    case "lewis":
      if (pz.valenceElectrons < 2 || pz.domains < 2) issues.push({ where, problem: "lewis: implausible structure data" });
      break;
  }
}

function auditChapter(c: Chapter, issues: Issue[]) {
  const where = (extra: string) => `Ch.${c.id} ${extra}`;
  if (!c.title || !c.crisis || c.crisis.length < 60) issues.push({ where: where("meta"), problem: "missing crisis narrative" });
  if (c.coldOpen.length < 4) issues.push({ where: where("coldOpen"), problem: "cold open too short" });
  if (c.discovery.objectives.length < 2) issues.push({ where: where("discovery"), problem: "needs at least 2 discovery goals" });
  c.discovery.objectives.forEach((o) => {
    if (!/^[a-z]+\\?\./.test(o.id)) issues.push({ where: where(`goal ${o.id}`), problem: "goal id does not look canonical" });
    if (o.sim !== c.discovery.sims.find((s) => s.id === o.sim)?.id)
      issues.push({ where: where(`goal ${o.id}`), problem: `goal references sim "${o.sim}" that is not mounted in this chapter` });
  });
  if (c.arena.problems.length < 4) issues.push({ where: where("arena"), problem: "needs at least 4 arena problems" });
  if (c.boss.stages.filter((s) => s.kind !== "dialogue").length < 2)
    issues.push({ where: where("boss"), problem: "boss needs at least 2 verification stages" });
  if (!c.invention.name) issues.push({ where: where("invention"), problem: "missing invention" });
  if (c.equations.length < 3) issues.push({ where: where("equations"), problem: "needs core equations" });
  if (c.traps.length < 3) issues.push({ where: where("traps"), problem: "needs conceptual traps" });

  auditPuzzle(where("crafting"), c.crafting.puzzle, issues);
  c.boss.stages.forEach((st, i) => {
    if (st.kind === "puzzle") auditPuzzle(where(`boss stage ${i}`), st.puzzle, issues);
  });

  // generate every problem across several seeds
  for (let seed = 1; seed <= 6; seed++) {
    const rng = new RNG(seed * 7919 + c.id * 131);
    c.arena.problems.forEach((t) => {
      let p: GeneratedProblem;
      try {
        p = t.make(rng.fork(seed));
      } catch (err) {
        issues.push({ where: where(`${t.id} seed${seed}`), problem: `generator threw: ${(err as Error).message}` });
        return;
      }
      auditProblem(where(`${t.id} seed${seed}`), p, issues);
      auditConsistency(where(`${t.id} seed${seed}`), p, issues);
    });
    c.boss.stages.forEach((st, i) => {
      if (st.kind !== "problem") return;
      let p: GeneratedProblem;
      try {
        p = st.template.make(rng.fork(seed * 31 + i));
      } catch (err) {
        issues.push({ where: where(`boss stage ${i} seed${seed}`), problem: `generator threw: ${(err as Error).message}` });
        return;
      }
      auditProblem(where(`boss stage ${i} seed${seed}`), p, issues);
      auditConsistency(where(`boss stage ${i} seed${seed}`), p, issues);
    });
  }
}

/** Numbers quoted in a worked solution, including "a × 10^b" and superscript forms. */
function quotedNumbers(text: string): number[] {
  const sup: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
  const t = text
    .replace(/×\s*10\^?([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, (_, e: string) => "e" + [...e].map((c) => sup[c]).join(""))
    .replace(/\s*×\s*10\^\(?(-?\d+)\)?/g, "e$1")
    .replace(/(\d)\s+(e-?\d)/g, "$1$2")
    .replace(/−/g, "-");
  return (t.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/g) ?? []).map(Number).filter((n) => isFinite(n));
}

/** Catches generators whose graded answer disagrees with their own explanation. */
function auditConsistency(where: string, p: GeneratedProblem, issues: Issue[]) {
  if (p.kind !== "numeric" || p.answer === 0) return;
  const nums = quotedNumbers([...p.steps, p.tiers[2].body].join(" | "));
  const scaled = p.unit?.includes("×10");
  const found = nums.some((n) => {
    const a = Math.abs(n);
    const b = Math.abs(p.answer);
    if (Math.abs(a - b) <= 0.03 * b) return true;
    if (!scaled || a === 0) return false;
    const k = Math.round(Math.log10(b / a));
    return Math.abs(a * 10 ** k - b) <= 0.03 * b;
  });
  if (!found) issues.push({ where, problem: `graded answer ${p.answer.toPrecision(4)} does not appear in the worked solution` });
}

export async function GET() {
  const issues: Issue[] = [];
  try {
    const pack = toChapter(examplePack as unknown as JsonChapter);
    const templates = [
      ...pack.arena.problems,
      ...pack.boss.stages.flatMap((s) => (s.kind === "problem" ? [s.template] : [])),
    ];
    templates.forEach((t) => {
      const q = t.make(new RNG(7));
      auditProblem(`example pack ${t.id}`, q, issues);
      auditConsistency(`example pack ${t.id}`, q, issues);
    });
  } catch (err) {
    issues.push({ where: "example pack", problem: (err as Error).message });
  }
  CHAPTERS.forEach((c) => auditChapter(c, issues));

  // dataset sanity
  if (ELEMENTS.length !== 118) issues.push({ where: "codex", problem: `expected 118 elements, found ${ELEMENTS.length}` });
  if (molarMass("H₂SO₄") === null || Math.abs((molarMass("H₂SO₄") ?? 0) - 98.08) > 0.05)
    issues.push({ where: "codex", problem: `molar mass of H₂SO₄ wrong: ${molarMass("H₂SO₄")}` });
  if (Math.abs((molarMass("CuSO₄·5H₂O") ?? 0) - 249.7) > 0.5)
    issues.push({ where: "codex", problem: `hydrate molar mass wrong: ${molarMass("CuSO₄·5H₂O")}` });
  if (Math.abs((molarMass("Ca(NO₃)₂") ?? 0) - 164.1) > 0.3)
    issues.push({ where: "codex", problem: `parenthesised molar mass wrong: ${molarMass("Ca(NO₃)₂")}` });
  if (countSigFigs("0.00450") !== 3) issues.push({ where: "codex", problem: "sig-fig engine miscounts 0.00450" });
  if (countSigFigs("12.50") !== 4) issues.push({ where: "codex", problem: "sig-fig engine miscounts 12.50" });
  if (THERMO.some((t) => !isFinite(t.h) || !isFinite(t.g) || !isFinite(t.s))) issues.push({ where: "codex", problem: "non-finite thermochemical datum" });
  if (KSP.some((k) => k.ksp <= 0)) issues.push({ where: "codex", problem: "non-positive Ksp" });
  if (REDUCTION_POTENTIALS.some((p) => !isFinite(p.e0))) issues.push({ where: "codex", problem: "non-finite reduction potential" });
  if (ACIDS.some((a) => a.ka.some((k) => k <= 0))) issues.push({ where: "codex", problem: "non-positive Ka" });
  if (BASES.some((b) => b.kb <= 0)) issues.push({ where: "codex", problem: "non-positive Kb" });

  // chapter coverage
  const ids = CHAPTERS.map((c) => c.id).sort((a, b) => a - b);
  for (let i = 1; i <= 25; i++) if (!ids.includes(i)) issues.push({ where: "curriculum", problem: `chapter ${i} is missing` });
  CHAPTERS.forEach((c) => {
    c.prerequisites.forEach((p) => {
      if (!ids.includes(p)) issues.push({ where: `Ch.${c.id}`, problem: `prerequisite Ch.${p} does not exist` });
      if (p >= c.id) issues.push({ where: `Ch.${c.id}`, problem: `prerequisite Ch.${p} is not earlier` });
    });
  });

  const problems = CHAPTERS.reduce((a, c) => a + c.arena.problems.length + c.boss.stages.filter((s) => s.kind === "problem").length, 0);
  return Response.json({
    ok: issues.length === 0,
    chapters: CHAPTERS.length,
    arcs: Array.from(new Set(CHAPTERS.map((c) => c.arc))).length,
    simulations: SIM_META.length,
    problemTemplates: problems,
    variantsVerifiedPerTemplate: 6,
    generatedInstancesChecked: problems * 6,
    elements: ELEMENTS.length,
    thermoRows: THERMO.length,
    issues,
  });
}
