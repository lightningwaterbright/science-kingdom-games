"use client";

import { useCallback, useMemo, useState } from "react";
import { audio } from "@/engine/audio";
import { fx } from "@/engine/fx";
import type { PuzzleConfig } from "@/data/chapters/types";
import { Btn } from "./sims/common";

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/sulph/g, "sulf")
    .replace(/aluminium/g, "aluminum")
    .replace(/caesium/g, "cesium")
    .replace(/[\s\-,().·]/g, "")
    .replace(/[₀-₉]/g, (c) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(c)));

const num = (s: string) => {
  const v = parseFloat(s.replace(/[^\d.eE+-]/g, ""));
  return isNaN(v) ? null : v;
};

export interface CraftResult {
  success: boolean;
  tries: number;
}

export function CraftingPuzzle({
  puzzle,
  title,
  onComplete,
}: {
  puzzle: PuzzleConfig;
  title: string;
  onComplete: (r: CraftResult) => void;
}) {
  const [tries, setTries] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [hinted, setHinted] = useState(false);

  const bump = useCallback(
    (ok: boolean, msg: string) => {
      setTries((t) => t + 1);
      setFeedback({ ok, msg });
      audio.play(ok ? "success" : "fail");
      if (!ok && tries >= 2) fx.critical();
      if (ok) setTimeout(() => onComplete({ success: true, tries: tries + 1 }), 700);
      else if (tries >= 1) setHinted(true);
    },
    [onComplete, tries],
  );

  const body = (() => {
    switch (puzzle.kind) {
      case "balance":
        return <BalanceGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "naming":
        return <NamingGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "titrate":
        return <TitrateGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "stoich":
        return <StoichGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "sigfig":
        return <SigfigGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "lewis":
        return <LewisGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "sequence":
        return <SequenceGame cfg={puzzle} bump={bump} hinted={hinted} />;
      case "redox":
        return <RedoxGame cfg={puzzle} bump={bump} hinted={hinted} />;
    }
  })();

  return (
    <section className="panel-warm rounded-2xl p-4">
      <header className="mb-3 flex flex-wrap items-center gap-2 border-b border-parchment-200/20 pb-2">
        <span className="rounded border border-ember-400/50 bg-ember-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-ember-400">
          Crafting / Synthesis
        </span>
        <h3 className="font-display text-sm font-bold text-parchment-50 sm:text-base">{title}</h3>
        <span className="eq ml-auto text-[11px] text-parchment-200/60">attempts: {tries}</span>
      </header>
      <p className="mb-3 text-[13px] leading-relaxed text-parchment-100/85">{puzzle.brief}</p>
      {body}
      {feedback && (
        <div
          className={`a-slide mt-3 rounded-lg border px-3 py-2 text-[13px] leading-relaxed ${
            feedback.ok ? "border-acid-400/50 bg-acid-400/10 text-acid-400" : "a-shake border-vex-400/50 bg-vex-400/10 text-vex-400"
          }`}
        >
          {feedback.msg}
        </div>
      )}
      {hinted && !feedback?.ok && (
        <div className="mt-2 rounded-lg border border-gold-400/35 bg-gold-400/8 px-3 py-2 text-[12.5px] leading-relaxed text-gold-400">
          ⚠ Hot-spot trap: {puzzle.trap}
        </div>
      )}
    </section>
  );
}

type Bump = (ok: boolean, msg: string) => void;
interface GameProps<T> {
  cfg: T;
  bump: Bump;
  hinted: boolean;
}

/* ───────────────────────── balance the equation ───────────────────────── */

function BalanceGame({ cfg, bump }: GameProps<{ brief: string; species: string[]; split: number; solution: number[]; trap: string }>) {
  const [coef, setCoef] = useState<number[]>(cfg.species.map(() => 1));
  const check = () => {
    const target = cfg.solution;
    const base = coef[0] / target[0];
    const consistent = base > 0 && coef.every((c, i) => Math.abs(c - target[i] * base) < 1e-6);
    const minimal = Math.abs(base - 1) < 1e-6;
    if (consistent && minimal) {
      const eqn = cfg.species
        .map((s, i) => `${coef[i] === 1 ? "" : coef[i]}${s}`)
        .reduce((acc, s, i) => acc + (i === 0 ? s : i === cfg.split ? ` → ${s}` : ` + ${s}`), "");
      bump(true, `Balanced with the smallest whole numbers: ${eqn}. Mass and charge both conserve.`);
    }
    else if (consistent) bump(false, "Balanced, but not in the smallest whole numbers — divide through by the common factor.");
    else bump(false, "Not balanced yet. Count every element on both sides, and never touch a subscript.");
  };
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-black/30 p-3">
        {cfg.species.map((s, i) => (
          <span key={s} className="flex items-center gap-1.5">
            {i === cfg.split && <span className="eq text-lg text-gold-400">→</span>}
            {i > 0 && i !== cfg.split && <span className="eq text-parchment-200/50">+</span>}
            <span className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCoef((c) => c.map((v, j) => (j === i ? Math.max(1, v - 1) : v)))}
                className="h-6 w-6 rounded border border-white/20 bg-black/40 text-[13px] text-parchment-100 hover:border-spark-400/60"
              >
                −
              </button>
              <span className="eq w-6 text-center text-[15px] font-bold text-acid-400">{coef[i]}</span>
              <button
                type="button"
                onClick={() => setCoef((c) => c.map((v, j) => (j === i ? Math.min(20, v + 1) : v)))}
                className="h-6 w-6 rounded border border-white/20 bg-black/40 text-[13px] text-parchment-100 hover:border-spark-400/60"
              >
                +
              </button>
            </span>
            <span className="eq text-[15px] text-parchment-50">{s}</span>
          </span>
        ))}
      </div>
      <Btn tone="acid" onClick={check}>
        ✓ check balance
      </Btn>
    </div>
  );
}

/* ───────────────────────── nomenclature gauntlet ───────────────────────── */

function NamingGame({ cfg, bump }: GameProps<{ items: { formula: string; name: string; rule: string }[]; trap: string }>) {
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [streak, setStreak] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const item = cfg.items[i];

  const submit = () => {
    const ok = norm(val) === norm(item.name);
    if (ok) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak >= Math.min(6, cfg.items.length)) {
        bump(true, `${nextStreak} correct names in a row — the Codex accepts your nomenclature.`);
      } else {
        audio.play("glass");
        setVal("");
        setI((x) => (x + 1) % cfg.items.length);
      }
    } else {
      setStreak(0);
      setMissed((m) => (m.includes(item.rule) ? m : [...m, item.rule]));
      bump(false, `"${val || "(blank)"}" is not the systematic name for ${item.formula}. Rule: ${item.rule}`);
    }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-black/30 p-3">
        <span className="eq text-2xl font-bold text-gold-400">{item.formula}</span>
        <span className="text-[11px] uppercase tracking-widest text-parchment-200/50">
          card {i + 1}/{cfg.items.length} · streak {streak}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="systematic name (e.g. iron(III) chloride)"
          className="eq min-w-[240px] flex-1 rounded-lg border border-white/20 bg-black/50 px-3 py-2 text-[14px] text-parchment-50 outline-none focus:border-spark-400/70"
        />
        <Btn tone="acid" onClick={submit}>
          submit ⏎
        </Btn>
        <Btn tone="ghost" onClick={() => { setVal(""); setI((x) => (x + 1) % cfg.items.length); }}>
          skip →
        </Btn>
      </div>
      {missed.length > 0 && (
        <div className="mt-3 space-y-1">
          {missed.map((m) => (
            <p key={m} className="rounded border border-gold-400/25 bg-gold-400/5 px-2 py-1 text-[11.5px] text-gold-400">
              {m}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── titration mini-game ────────────────────────── */

function TitrateGame({ cfg, bump }: GameProps<{ analyte: { molarity: number; volumeMl: number; protons: number; formula: string }; titrant: { molarity: number; formula: string }; indicator: { name: string; colorAcid: string; colorBase: string; range: string }; trap: string }>) {
  const eqV = (cfg.analyte.molarity * cfg.analyte.volumeMl * cfg.analyte.protons) / cfg.titrant.molarity;
  const [added, setAdded] = useState(0);
  const [guessV, setGuessV] = useState("");
  const [guessM, setGuessM] = useState("");

  const pH = (() => {
    const nA = cfg.analyte.molarity * cfg.analyte.volumeMl * cfg.analyte.protons;
    const nB = cfg.titrant.molarity * added;
    const V = cfg.analyte.volumeMl + added;
    if (Math.abs(added - eqV) < 1e-6) return 7;
    if (added < eqV) return -Math.log10(Math.max(1e-14, (nA - nB) / V));
    return 14 + Math.log10(Math.max(1e-14, (nB - nA) / V));
  })();
  const pink = pH > 8.3;

  const check = () => {
    const v = num(guessV);
    const m = num(guessM);
    if (v === null || m === null) return bump(false, "Enter both the equivalence volume you read and the molarity you computed.");
    const vOk = Math.abs(v - eqV) <= 0.1;
    const mOk = Math.abs(m - cfg.analyte.molarity) / cfg.analyte.molarity <= 0.01;
    if (vOk && mOk) bump(true, `Endpoint found: V_eq = ${eqV.toFixed(2)} mL → ${cfg.analyte.formula} is ${cfg.analyte.molarity.toFixed(4)} M. Assay certified.`);
    else if (vOk) bump(false, `Volume right (${eqV.toFixed(2)} mL) but the molarity is off. M = M_titrant × V_eq / (n_H⁺ × V_analyte) = ${cfg.analyte.molarity.toFixed(4)} M.`);
    else bump(false, `Your endpoint is off. The true vertical jump is at ${eqV.toFixed(2)} mL — stop inside ±0.1 mL.`);
  };

  return (
    <div>
      <div className="mb-3 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div className="rounded-lg border border-white/10 bg-black/30 p-3">
          <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-widest text-parchment-200/55">
            <span>burette · {cfg.titrant.formula} {cfg.titrant.molarity.toFixed(3)} M</span>
            <span className="eq text-gold-400">{added.toFixed(2)} mL</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-spark-500 to-acid-400" style={{ width: `${Math.min(100, (added / (eqV * 1.4)) * 100)}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Btn tone="acid" onClick={() => { setAdded((a) => a + 1); audio.play("drop"); }}>+1.00 mL</Btn>
            <Btn tone="acid" onClick={() => { setAdded((a) => a + 0.1); audio.play("drop"); }}>+0.10 mL</Btn>
            <Btn tone="acid" onClick={() => { setAdded((a) => a + 0.02); audio.play("drop"); }}>+0.02 mL</Btn>
            <Btn tone="ghost" onClick={() => setAdded(0)}>⟲ refill</Btn>
          </div>
        </div>
        <div
          className="flex h-full min-h-[110px] flex-col items-center justify-center rounded-lg border transition-colors duration-300"
          style={{ borderColor: pink ? "#ff5fa2" : "rgba(255,255,255,0.15)", background: pink ? "rgba(255,95,162,0.16)" : "rgba(0,0,0,0.3)" }}
        >
          <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">flask</span>
          <span className="eq text-2xl font-bold" style={{ color: pink ? "#ff5fa2" : "#e8eef7" }}>
            pH {pH.toFixed(2)}
          </span>
          <span className="text-[11px] text-parchment-200/70">
            {cfg.indicator.name}: {pink ? cfg.indicator.colorBase : cfg.indicator.colorAcid}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input value={guessV} onChange={(e) => setGuessV(e.target.value)} placeholder="V_eq (mL)" className="eq w-32 rounded-lg border border-white/20 bg-black/50 px-2 py-1.5 text-[13px] text-parchment-50 outline-none focus:border-spark-400/70" />
        <input value={guessM} onChange={(e) => setGuessM(e.target.value)} placeholder={`M of ${cfg.analyte.formula}`} className="eq w-40 rounded-lg border border-white/20 bg-black/50 px-2 py-1.5 text-[13px] text-parchment-50 outline-none focus:border-spark-400/70" />
        <Btn tone="acid" onClick={check}>✓ certify assay</Btn>
        <span className="text-[11px] text-parchment-200/60">
          analyte: {cfg.analyte.volumeMl.toFixed(2)} mL, {cfg.analyte.protons} ionisable H⁺ · indicator range {cfg.indicator.range}
        </span>
      </div>
    </div>
  );
}

/* ───────────────────────── stoichiometry charge-up ────────────────────── */

function StoichGame({ cfg, bump }: GameProps<{ equation: string; coefficients: number[]; species: { formula: string; molarMass: number }[]; available: number[]; askedProduct: number; trap: string }>) {
  const nAvail = cfg.species.map((s, i) => (i < cfg.available.length ? cfg.available[i] / s.molarMass : Infinity));
  const xi = nAvail.map((n, i) => (i < cfg.coefficients.length && cfg.coefficients[i] > 0 && nAvail[i] !== Infinity ? n / cfg.coefficients[i] : Infinity));
  const limIdx = xi.indexOf(Math.min(...xi.filter((v) => v !== Infinity)));
  const productMol = xi[limIdx] * cfg.coefficients[cfg.askedProduct];
  const productMass = productMol * cfg.species[cfg.askedProduct].molarMass;
  const [pickLim, setPickLim] = useState<number | null>(null);
  const [mass, setMass] = useState("");

  const check = () => {
    const m = num(mass);
    if (pickLim !== limIdx) return bump(false, `Wrong limiting reactant. Divide each mole amount by its coefficient: ${cfg.species.map((s, i) => `${s}: ${(nAvail[i] === Infinity ? "—" : nAvail[i].toFixed(3))}/${cfg.coefficients[i]} = ${xi[i] === Infinity ? "—" : xi[i].toFixed(3)}`).join(" · ")}`);
    if (m === null) return bump(false, "Enter the theoretical mass of the product.");
    if (Math.abs(m - productMass) / productMass <= 0.02) bump(true, `Reactor charged correctly: ${cfg.species[limIdx].formula} limits, theoretical yield ${productMass.toFixed(2)} g of ${cfg.species[cfg.askedProduct].formula}.`);
    else bump(false, `Limiting reactant right, yield wrong. n(product) = ξ × ${cfg.coefficients[cfg.askedProduct]} = ${productMol.toFixed(4)} mol → ${productMass.toFixed(2)} g.`);
  };

  return (
    <div>
      <div className="mb-3 grid gap-2 sm:grid-cols-3">
        {cfg.species.map((s, i) => (
          <div key={s.formula} className="rounded-lg border border-white/10 bg-black/30 p-2">
            <div className="eq text-[13px] font-bold text-parchment-50">
              {cfg.coefficients[i]} {s.formula}
            </div>
            <div className="eq text-[11px] text-parchment-200/60">
              M = {s.molarMass} g/mol · available: {i < cfg.available.length ? `${cfg.available[i]} g (${nAvail[i].toFixed(3)} mol)` : "—"}
            </div>
          </div>
        ))}
      </div>
      <div className="eq mb-2 text-[13px] text-gold-400">{cfg.equation}</div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">limiting:</span>
        {cfg.species.slice(0, cfg.available.length).map((s, i) => (
          <Btn key={s.formula} tone={pickLim === i ? "spark" : "ghost"} active={pickLim === i} onClick={() => setPickLim(i)}>
            {s.formula}
          </Btn>
        ))}
        <input value={mass} onChange={(e) => setMass(e.target.value)} placeholder={`theoretical g of ${cfg.species[cfg.askedProduct].formula}`} className="eq w-56 rounded-lg border border-white/20 bg-black/50 px-2 py-1.5 text-[13px] text-parchment-50 outline-none focus:border-spark-400/70" />
        <Btn tone="acid" onClick={check}>✓ charge reactor</Btn>
      </div>
    </div>
  );
}

/* ───────────────────────── sig-fig bench ──────────────────────────────── */

function SigfigGame({ cfg, bump }: GameProps<{ items: { raw: string; op: "count" | "round"; sigFigs?: number; expected: string; rule: string }[]; trap: string }>) {
  const [vals, setVals] = useState<string[]>(cfg.items.map(() => ""));
  const [checked, setChecked] = useState<boolean[]>(cfg.items.map(() => false));

  const check = () => {
    const results = cfg.items.map((it, i) => {
      const v = num(vals[i]);
      const e = num(it.expected);
      if (v === null || e === null) return vals[i].trim() === it.expected.trim();
      return Math.abs(v - e) < 1e-9 || Math.abs(v - e) / Math.max(Math.abs(e), 1e-9) < 0.005;
    });
    setChecked(results);
    const wrong = results.findIndex((r) => !r);
    if (wrong === -1) bump(true, "Every reading reported with the correct precision. Tala signs off on your bench.");
    else {
      const it = cfg.items[wrong];
      bump(false, `"${it.raw}" → you said ${vals[wrong] || "(blank)"}, expected ${it.expected}. ${it.rule}`);
    }
  };

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2">
        {cfg.items.map((it, i) => (
          <div key={it.raw + i} className={`rounded-lg border p-2 ${checked[i] ? "border-acid-400/50 bg-acid-400/8" : "border-white/10 bg-black/30"}`}>
            <div className="eq mb-1 text-[14px] font-bold text-gold-400">{it.raw}</div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">
                {it.op === "count" ? "sig figs" : `round to ${it.sigFigs} s.f.`}
              </span>
              <input
                value={vals[i]}
                onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                className="eq w-24 rounded border border-white/20 bg-black/50 px-2 py-1 text-[13px] text-parchment-50 outline-none focus:border-spark-400/70"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3">
        <Btn tone="acid" onClick={check}>
          ✓ certify the bench
        </Btn>
      </div>
    </div>
  );
}

/* ───────────────────────── Lewis / VSEPR builder ──────────────────────── */

function LewisGame({ cfg, bump }: GameProps<{ molecule: string; valenceElectrons: number; domains: number; lonePairs: number; geometry: string; hybridization: string; polar: boolean; trap: string }>) {
  const [ve, setVe] = useState("");
  const [dom, setDom] = useState<number | null>(null);
  const [lp, setLp] = useState<number | null>(null);
  const [geom, setGeom] = useState<string | null>(null);
  const [hyb, setHyb] = useState<string | null>(null);
  const [polar, setPolar] = useState<boolean | null>(null);

  const geoms = useMemo(
    () => ["linear", "trigonal planar", "tetrahedral", "bent", "bent (tetrahedral electron geometry)", "trigonal pyramidal", "trigonal planar (locally, slightly pyramidalised by curvature)", "square planar", "octahedral", "seesaw", "T-shaped"],
    [],
  );
  const hybs = ["sp", "sp²", "sp³", "sp³d", "sp³d²"];

  const check = () => {
    const n = num(ve);
    const errs: string[] = [];
    if (n !== cfg.valenceElectrons) errs.push(`valence electrons should be ${cfg.valenceElectrons}`);
    if (dom !== cfg.domains) errs.push(`electron domains should be ${cfg.domains}`);
    if (lp !== cfg.lonePairs) errs.push(`lone pairs on the central atom should be ${cfg.lonePairs}`);
    if (geom !== cfg.geometry) errs.push(`geometry is ${cfg.geometry}`);
    if (hyb !== cfg.hybridization) errs.push(`hybridisation is ${cfg.hybridization}`);
    if (polar !== cfg.polar) errs.push(`the species is ${cfg.polar ? "polar" : "nonpolar"}`);
    if (errs.length === 0) bump(true, `${cfg.molecule} built correctly: ${cfg.valenceElectrons} e⁻, ${cfg.domains} domains, ${cfg.geometry}, ${cfg.hybridization}, ${cfg.polar ? "polar" : "nonpolar"}.`);
    else bump(false, `Not yet — ${errs.join("; ")}.`);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-white/10 bg-black/30 p-3">
        <div className="eq text-2xl font-bold text-gold-400">{cfg.molecule}</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">total valence e⁻</span>
          <input value={ve} onChange={(e) => setVe(e.target.value)} className="eq w-20 rounded border border-white/20 bg-black/50 px-2 py-1 text-[13px] text-parchment-50 outline-none focus:border-spark-400/70" />
        </div>
      </div>
      <Row label="electron domains" value={dom} options={[2, 3, 4, 5, 6]} onPick={setDom} />
      <Row label="lone pairs on central atom" value={lp} options={[0, 1, 2, 3]} onPick={setLp} />
      <div>
        <div className="mb-1 text-[10px] uppercase tracking-widest text-parchment-200/55">molecular geometry</div>
        <div className="flex flex-wrap gap-1">
          {geoms.map((g) => (
            <Btn key={g} small tone={geom === g ? "spark" : "ghost"} active={geom === g} onClick={() => setGeom(g)}>
              {g}
            </Btn>
          ))}
        </div>
      </div>
      <Row label="hybridisation" value={hyb === null ? null : hybs.indexOf(hyb)} options={hybs.map((_, i) => i)} render={(i) => hybs[i]} onPick={(i) => setHyb(hybs[i])} />
      <div>
        <div className="mb-1 text-[10px] uppercase tracking-widest text-parchment-200/55">polarity</div>
        <div className="flex gap-1">
          <Btn tone="ember" active={polar === true} onClick={() => setPolar(true)}>polar (μ ≠ 0)</Btn>
          <Btn tone="spark" active={polar === false} onClick={() => setPolar(false)}>nonpolar (μ = 0)</Btn>
        </div>
      </div>
      <Btn tone="acid" onClick={check}>
        ✓ submit structure
      </Btn>
    </div>
  );
}

function Row({
  label,
  value,
  options,
  onPick,
  render,
}: {
  label: string;
  value: number | null;
  options: number[];
  onPick: (i: number) => void;
  render?: (i: number) => string;
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-widest text-parchment-200/55">{label}</div>
      <div className="flex flex-wrap gap-1">
        {options.map((o, i) => (
          <Btn key={o} small tone={value === o ? "spark" : "ghost"} active={value === o} onClick={() => onPick(render ? i : o)}>
            {render ? render(i) : String(o)}
          </Btn>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── ordered procedure ──────────────────────────── */

function SequenceGame({ cfg, bump }: GameProps<{ steps: string[]; shuffled: string[]; trap: string }>) {
  const [pool, setPool] = useState<string[]>(cfg.shuffled);
  const [chosen, setChosen] = useState<string[]>([]);

  const pick = (s: string) => {
    const nextChosen = [...chosen, s];
    setChosen(nextChosen);
    setPool((p) => p.filter((x) => x !== s));
    audio.play("click");
    if (nextChosen.length === cfg.steps.length) {
      const correct = nextChosen.every((v, i) => v === cfg.steps[i]);
      if (correct) bump(true, "Procedure correct — every step depends on the one before it. Signed off.");
      else {
        const firstWrong = nextChosen.findIndex((v, i) => v !== cfg.steps[i]);
        bump(false, `Step ${firstWrong + 1} is out of order: "${nextChosen[firstWrong].slice(0, 60)}…" belongs later. Correct order restarts.`);
        setTimeout(() => {
          setChosen([]);
          setPool(cfg.shuffled);
        }, 900);
      }
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <div className="mb-1 text-[10px] uppercase tracking-widest text-parchment-200/55">your procedure ({chosen.length}/{cfg.steps.length})</div>
        <ol className="space-y-1">
          {chosen.map((s, i) => (
            <li key={s} className="a-slide rounded border border-acid-400/35 bg-acid-400/8 px-2 py-1 text-[12px] text-parchment-100/90">
              <span className="eq mr-1 text-acid-400">{i + 1}.</span>
              {s.replace(/^\d+\.\s*/, "")}
            </li>
          ))}
          {chosen.length === 0 && <li className="text-[12px] text-parchment-200/45">Click steps in the correct order →</li>}
        </ol>
        {chosen.length > 0 && (
          <div className="mt-2">
            <Btn tone="ghost" small onClick={() => { setChosen([]); setPool(cfg.shuffled); }}>
              ⟲ reset order
            </Btn>
          </div>
        )}
      </div>
      <div>
        <div className="mb-1 text-[10px] uppercase tracking-widest text-parchment-200/55">available steps</div>
        <div className="flex flex-col gap-1">
          {pool.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => pick(s)}
              className="rounded border border-white/12 bg-black/30 px-2 py-1.5 text-left text-[12px] text-parchment-100/85 transition-all hover:border-spark-400/60 hover:bg-spark-400/8 active:scale-[0.99]"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── redox balancing ────────────────────────────── */

function RedoxGame({ cfg, bump }: GameProps<{ medium: "acidic" | "basic"; unbalanced: string; halfOx: string; halfRed: string; balanced: string; coefficients: { species: string[]; split: number; solution: number[] }; trap: string }>) {
  const [coef, setCoef] = useState<number[]>(cfg.coefficients.species.map(() => 1));
  const check = () => {
    const t = cfg.coefficients.solution;
    const base = coef[0] / t[0];
    const ok = base > 0 && coef.every((c, i) => Math.abs(c - t[i] * base) < 1e-9);
    if (ok && Math.abs(base - 1) < 1e-9) bump(true, `Balanced in ${cfg.medium} solution: ${cfg.balanced}. Electrons lost = electrons gained.`);
    else if (ok) bump(false, "Correct ratios, but not the smallest whole numbers.");
    else bump(false, `Not balanced. ${cfg.halfOx} · ${cfg.halfRed} — make the electron counts equal before adding the halves.`);
  };
  return (
    <div>
      <div className="eq mb-2 rounded-lg border border-white/10 bg-black/30 p-3 text-[14px] text-parchment-50">{cfg.unbalanced}</div>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <div className="eq rounded-lg border border-ember-400/30 bg-ember-400/8 p-2 text-[12.5px] text-ember-400">
          oxidation: {cfg.halfOx}
        </div>
        <div className="eq rounded-lg border border-spark-400/30 bg-spark-400/8 p-2 text-[12.5px] text-spark-300">
          reduction: {cfg.halfRed}
        </div>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-black/30 p-3">
        {cfg.coefficients.species.map((s, i) => (
          <span key={s} className="flex items-center gap-1">
            {i === cfg.coefficients.split && <span className="eq text-lg text-gold-400">→</span>}
            {i > 0 && i !== cfg.coefficients.split && <span className="eq text-parchment-200/50">+</span>}
            <button type="button" onClick={() => setCoef((c) => c.map((v, j) => (j === i ? Math.max(1, v - 1) : v)))} className="h-6 w-6 rounded border border-white/20 bg-black/40 text-[13px] hover:border-spark-400/60">
              −
            </button>
            <span className="eq w-6 text-center text-[15px] font-bold text-acid-400">{coef[i]}</span>
            <button type="button" onClick={() => setCoef((c) => c.map((v, j) => (j === i ? Math.min(30, v + 1) : v)))} className="h-6 w-6 rounded border border-white/20 bg-black/40 text-[13px] hover:border-spark-400/60">
              +
            </button>
            <span className="eq text-[14px] text-parchment-50">{s}</span>
          </span>
        ))}
      </div>
      <Btn tone="acid" onClick={check}>
        ✓ check half-reaction balance ({cfg.medium})
      </Btn>
    </div>
  );
}
