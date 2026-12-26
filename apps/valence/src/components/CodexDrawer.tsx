"use client";

import { useMemo, useState } from "react";
import { audio } from "@/engine/audio";
import { BY_SYMBOL, CATEGORY_LABEL, ELEMENTS, colorFor, cpk, type Element } from "@/data/elements";
import {
  ACIDS, ACTIVITY_SERIES, BASES, COMMON_IONS, CONSTANTS, FUNCTIONAL_GROUPS, GREEK_PREFIXES, KF, KSP,
  MOLAR_MASSES, OXOANION_NAMING, PRESSURE_EQUIV, REDUCTION_POTENTIALS, SI_PREFIXES, SOLUBILITY_RULES,
  SPECTROCHEMICAL, THERMO, UNIT_CONVERSIONS,
} from "@/data/codex";
import { CHAPTERS } from "@/data/chapters";
import { countSigFigs } from "@/engine/sigfig";
import { molarMass } from "@/engine/formula";
import { Btn } from "./sims/common";

type Tab =
  | "table"
  | "thermo"
  | "acidbase"
  | "ksp"
  | "potentials"
  | "constants"
  | "solubility"
  | "naming"
  | "calculator";

const TABS: { k: Tab; label: string }[] = [
  { k: "table", label: "Periodic Table" },
  { k: "thermo", label: "App.1 Thermo" },
  { k: "acidbase", label: "App.2 Ka/Kb" },
  { k: "ksp", label: "App.3 Ksp/Kf" },
  { k: "potentials", label: "App.4 E°" },
  { k: "constants", label: "App.5 Constants" },
  { k: "solubility", label: "App.6 Rules" },
  { k: "naming", label: "App.7 Naming" },
  { k: "calculator", label: "Calculator" },
];

export function CodexDrawer({ onClose, badges }: { onClose: () => void; badges: string[] }) {
  const [tab, setTab] = useState<Tab>("table");
  const [sel, setSel] = useState<Element | null>(BY_SYMBOL["O"] ?? null);
  const [tableQuery, setTableQuery] = useState("");

  const filtered = useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    if (!q) return ELEMENTS;
    return ELEMENTS.filter(
      (e) => e.symbol.toLowerCase() === q || e.name.toLowerCase().includes(q || "zzz") || String(e.z) === q,
    );
  }, [tableQuery]);

  return (
    <div className="safe-modal fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="panel flex h-full w-full max-w-[1100px] flex-col rounded-none border-y-0 border-r-0"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/40 px-3 py-2">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-parchment-50">
            Live Codex & Appendices
          </h2>
          <span className="rounded border border-acid-400/40 bg-acid-400/10 px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-acid-400">
            open during any problem
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="eq hidden text-[11px] text-parchment-200/50 sm:block">
              badges earned: {badges.length ? badges.join(" ") : "none yet"}
            </span>
            <Btn tone="ghost" small onClick={onClose}>✕ close (Esc)</Btn>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-white/10 bg-black/25 px-2 py-1.5">
          {TABS.map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => { audio.play("ui"); setTab(t.k); }}
              className={`whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-semibold transition-all ${
                tab === t.k
                  ? "border-spark-400/60 bg-spark-400/15 text-spark-300"
                  : "border-white/10 bg-black/30 text-parchment-200/60 hover:border-white/25"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "table" && (
            <div className="grid gap-3 xl:grid-cols-[1fr_300px]">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <input
                    value={tableQuery}
                    onChange={(e) => setTableQuery(e.target.value)}
                    placeholder="search symbol, name or Z (e.g. Fe, gold, 26)"
                    className="eq w-64 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-[12px] text-parchment-50 outline-none focus:border-spark-400/60"
                  />
                  <span className="text-[11px] text-parchment-200/50">
                    {filtered.length === 118 ? "118 elements" : `${filtered.length} match`} · click any tile for the live Bohr model
                  </span>
                </div>
                <div className="overflow-x-auto pb-1">
                <div
                  className="ptable grid gap-[3px]"
                  style={{ gridTemplateColumns: "repeat(18, minmax(0,1fr))" }}
                >
                  {Array.from({ length: 10 * 18 }).map((_, i) => {
                    const row = Math.floor(i / 18) + 1;
                    const col = (i % 18) + 1;
                    const el = ELEMENTS.find((e) => e.col === col && e.row === row);
                    if (!el) return <div key={i} />;
                    const dim = tableQuery.trim() && !filtered.includes(el);
                    return (
                      <button
                        key={el.z}
                        type="button"
                        onClick={() => { audio.play("click"); setSel(el); }}
                        className={`group relative aspect-square rounded-[4px] border text-left transition-all ${
                          sel?.z === el.z ? "scale-110 z-10" : "hover:scale-105"
                        }`}
                        style={{
                          borderColor: sel?.z === el.z ? colorFor(el.category) : "rgba(255,255,255,0.14)",
                          background: `linear-gradient(160deg, ${colorFor(el.category)}${dim ? "14" : "30"}, rgba(6,9,14,0.9))`,
                          opacity: dim ? 0.28 : 1,
                        }}
                        title={`${el.name} (Z=${el.z})`}
                      >
                        <span className="eq block text-[7px] leading-none text-parchment-200/60">{el.z}</span>
                        <span className="block text-center text-[11px] font-bold leading-tight" style={{ color: colorFor(el.category) }}>
                          {el.symbol}
                        </span>
                        <span className="eq block text-center text-[6.5px] leading-none text-parchment-200/50">
                          {el.mass ? el.mass.toFixed(el.mass < 10 ? 3 : 1) : "—"}
                        </span>
                        {badges.includes(el.symbol) && (
                          <span className="absolute -right-0.5 -top-0.5 text-[8px]">🏅</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.keys(CATEGORY_LABEL).map((c) => (
                    <span key={c} className="flex items-center gap-1 text-[10px] text-parchment-200/60">
                      <span className="h-2 w-2 rounded-full" style={{ background: colorFor(c as never) }} />
                      {CATEGORY_LABEL[c as keyof typeof CATEGORY_LABEL]}
                    </span>
                  ))}
                </div>
              </div>

              {sel && <ElementDetail el={sel} badges={badges} />}
            </div>
          )}

          {tab === "thermo" && (
            <Table
              title="Appendix 1 · Standard thermodynamic data at 25 °C, 1 atm"
              cols={["species", "ΔHf° kJ/mol", "ΔGf° kJ/mol", "S° J/mol·K"]}
              rows={THERMO.map((r) => [r.species, r.h.toFixed(1), r.g.toFixed(1), r.s.toFixed(1)])}
              note="Elements in their standard states have ΔHf° = ΔGf° = 0 but a NON-ZERO entropy. ΔH°rxn = Σn·ΔHf°(products) − Σn·ΔHf°(reactants)."
            />
          )}

          {tab === "acidbase" && (
            <div className="grid gap-3 lg:grid-cols-2">
              <Table
                title="Appendix 2a · Weak acids (Ka at 25 °C)"
                cols={["acid", "formula", "Ka₁", "Ka₂", "Ka₃"]}
                rows={ACIDS.map((a) => [a.name, a.formula, a.ka[0].toExponential(1), a.ka[1]?.toExponential(1) ?? "—", a.ka[2]?.toExponential(1) ?? "—"])}
                note="Ka·Kb = Kw = 1.0 × 10⁻¹⁴ for a conjugate pair. The stronger the acid, the weaker its conjugate base."
              />
              <Table
                title="Appendix 2b · Weak bases (Kb at 25 °C)"
                cols={["base", "formula", "Kb", "pKb"]}
                rows={BASES.map((b) => [b.name, b.formula, b.kb.toExponential(1), (-Math.log10(b.kb)).toFixed(2)])}
                note="pH = pKa + log([A⁻]/[HA]) works within pKa ± 1 — outside that range the buffer is exhausted."
              />
            </div>
          )}

          {tab === "ksp" && (
            <div className="grid gap-3 lg:grid-cols-2">
              <Table
                title="Appendix 3a · Solubility products (25 °C)"
                cols={["solid", "ions", "Ksp"]}
                rows={KSP.map((k) => [k.solid, k.ions, k.ksp.toExponential(1)])}
                note="Q > Ksp → precipitate. Never compare solubilities from Ksp alone when stoichiometries differ."
              />
              <Table
                title="Appendix 3b · Complex-ion formation constants"
                cols={["complex ion", "Kf"]}
                rows={KF.map((k) => [k.ion, k.kf.toExponential(1)])}
                note="A large Kf can dissolve an otherwise insoluble salt: AgCl(s) + 2NH₃ → Ag(NH₃)₂⁺ + Cl⁻."
              />
            </div>
          )}

          {tab === "potentials" && (
            <Table
              title="Appendix 4 · Standard reduction potentials (25 °C, 1 M, acidic)"
              cols={["half-reaction", "E° (V)"]}
              rows={REDUCTION_POTENTIALS.map((p) => [p.halfReaction, p.e0.toFixed(2)])}
              note="E°cell = E°cathode − E°anode using BOTH as reductions. Reverse a half-reaction and E° keeps its magnitude but the sign flips in the subtraction, not by editing the table."
            />
          )}

          {tab === "constants" && (
            <div className="grid gap-3 lg:grid-cols-2">
              <Table title="Appendix 5a · Fundamental constants" cols={["symbol", "quantity", "value", "unit"]} rows={CONSTANTS.map((c) => [c.sym, c.name, c.value, c.unit])} note="Use R = 0.08206 L·atm/(mol·K) with pressures in atm; R = 8.314 J/(mol·K) with energies." />
              <div className="space-y-3">
                <Table title="Appendix 5b · SI prefixes" cols={["prefix", "name", "factor"]} rows={SI_PREFIXES.map((p) => [p.p, p.n, p.f.toExponential(0)])} note="Exact conversions (1 in = 2.54 cm, 1 cal = 4.184 J) have infinite significant figures." />
                <Table title="Appendix 5c · Pressure equivalents" cols={["equivalence"]} rows={PRESSURE_EQUIV.map((p) => [p])} note="1 atm = 760 mmHg = 760 torr exactly." />
                <Table title="Appendix 5d · Unit conversions" cols={["conversion"]} rows={UNIT_CONVERSIONS.map((u) => [u])} note="ΔT in kelvin equals ΔT in Celsius, but 1 K = 1.8 °F." />
                <Table
                  title="Appendix 5e · CPK model colours"
                  cols={["element", "colour", "swatch"]}
                  rows={["H", "C", "N", "O", "F", "P", "S", "Cl", "Br", "I", "Na", "Fe", "Cu", "Zn", "Ag", "Au"].map((s) => [s, cpk(s), "■"])}
                  note="Carbon is drawn charcoal with a cyan ring in this interface; hydrogen silver-white; oxygen coral-red; nitrogen electric-blue; chlorine neon-green; sulfur amber-gold."
                />
              </div>
            </div>
          )}

          {tab === "solubility" && (
            <div className="grid gap-3 lg:grid-cols-2">
              <div>
                <Table title="Appendix 6a · Solubility rules for ionic compounds in water" cols={["rule", "detail"]} rows={SOLUBILITY_RULES.map((r) => [r.rule, r.detail])} note="Net ionic equations: delete spectators, keep solids, weak electrolytes, gases and liquids whole." />
                <Table title="Appendix 6b · Activity series of the metals" cols={["series"]} rows={ACTIVITY_SERIES.map((a) => [a])} note="A metal reduces the ion of any metal below it; above hydrogen it displaces H₂ from acid." />
              </div>
              <div>
                <Table title="Appendix 6c · Spectrochemical series (ligand field strength)" cols={["series"]} rows={SPECTROCHEMICAL.map((s) => [s])} note="Weak field → high spin; strong field → low spin. Δ_tet ≈ 4/9 Δ_oct." />
                <Table title="Appendix 6d · Common molar masses (g/mol)" cols={["formula", "M"]} rows={Object.entries(MOLAR_MASSES).map(([k, v]) => [k, v.toFixed(2)])} note="Any formula can be computed live in the Calculator tab." />
              </div>
            </div>
          )}

          {tab === "naming" && (
            <div className="grid gap-3 lg:grid-cols-2">
              <Table title="Appendix 7a · Common ions" cols={["formula", "name", "charge"]} rows={COMMON_IONS.map((i) => [i.f, i.n, String(i.c > 0 ? `+${i.c}` : i.c)])} note="Roman numerals only for metals with variable charge; never sodium(I) or zinc(II)." />
              <div className="space-y-3">
                <Table title="Appendix 7b · Greek prefixes (molecular compounds)" cols={["count", "prefix"]} rows={GREEK_PREFIXES.map((g) => [String(g.n), g.g])} note="mono- is dropped on the first element: CO is carbon monoxide, not monocarbon monoxide." />
                <Table title="Appendix 7c · Oxoanion and oxoacid naming" cols={["prefix", "suffix", "note"]} rows={OXOANION_NAMING.map((o) => [o.prefix, o.suffix, o.note])} note="-ate → -ic acid; -ite → -ous acid; per-…-ate → per-…-ic acid." />
                <Table title="Appendix 7d · Organic functional groups" cols={["group", "general", "suffix", "example"]} rows={FUNCTIONAL_GROUPS.map((f) => [f.group, f.general, f.suffix, f.example])} note="The principal functional group decides the suffix; everything else becomes a prefix." />
              </div>
            </div>
          )}

          {tab === "calculator" && <Calculator />}
        </div>
      </aside>
    </div>
  );
}

/* ───────────────── element detail with live Bohr/quantum animation ───────── */

function ElementDetail({ el, badges }: { el: Element; badges: string[] }) {
  const chapters = CHAPTERS.filter((c) => c.elementBadges.includes(el.symbol));
  const earned = badges.includes(el.symbol);
  const maxShell = el.shells.length;

  return (
    <div className="rounded-xl border p-3" style={{ borderColor: colorFor(el.category) + "55", background: `linear-gradient(160deg, ${colorFor(el.category)}12, rgba(6,9,14,0.9))` }}>
      <div className="flex items-start gap-3">
        <svg viewBox="0 0 200 200" width={168} height={168} className="shrink-0">
          <circle cx="100" cy="100" r="14" fill={colorFor(el.category)} opacity="0.9" />
          <text x="100" y="105" textAnchor="middle" fontSize="13" fontWeight="700" fill="#07090f" fontFamily="JetBrains Mono, monospace">
            {el.symbol}
          </text>
          {el.shells.map((count, i) => {
            const r = 26 + i * (66 / Math.max(1, maxShell));
            return (
              <g key={i}>
                <circle cx="100" cy="100" r={r} fill="none" stroke="rgba(140,232,255,0.22)" strokeWidth="1" />
                {Array.from({ length: Math.min(count, 18) }).map((_, k) => {
                  const angle = (k / Math.min(count, 18)) * Math.PI * 2;
                  const x = 100 + Math.cos(angle) * r;
                  const y = 100 + Math.sin(angle) * r;
                  return (
                    <circle key={k} cx={x} cy={y} r="2.6" fill="#8ce8ff">
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from={`0 100 100`}
                        to={`${i % 2 ? -360 : 360} 100 100`}
                        dur={`${9 + i * 4}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  );
                })}
                <text x={100 + r + 4} y="100" fontSize="8" fill="#b9a077" fontFamily="JetBrains Mono, monospace">
                  n={i + 1}: {count}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold" style={{ color: colorFor(el.category) }}>
            {el.name}
          </h3>
          <div className="eq text-[11px] text-parchment-200/60">
            Z = {el.z} · A ≈ {el.mass ?? "—"} · {CATEGORY_LABEL[el.category]}
          </div>
          <div className="eq mt-1 text-[12px] text-spark-300">{el.config}</div>
          <div className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
            <Stat k="EN (Pauling)" v={el.en?.toFixed(2) ?? "—"} />
            <Stat k="radius (pm)" v={String(el.radius ?? "—")} />
            <Stat k="IE₁ (kJ/mol)" v={String(el.ie1 ?? "—")} />
            <Stat k="oxidation" v={el.oxidation.join(", ")} />
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-white/10 bg-black/30 p-2">
        <div className="text-[10px] font-bold uppercase tracking-widest text-parchment-200/50">
          story status
        </div>
        <div className="mt-1 text-[12px] leading-relaxed text-parchment-100/80">
          {earned ? (
            <>🏅 <span className="text-acid-400">Element badge earned</span> — awarded in {chapters.map((c) => `Ch.${c.id} (${c.title})`).join("; ") || "the Chronicle"}.</>
          ) : chapters.length > 0 ? (
            <>🔒 Not yet earned — this badge drops when you complete {chapters.map((c) => `Ch.${c.id}`).join(" or ")}.</>
          ) : (
            <>Reference element — appears in the Codex tables and simulations.</>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded border border-white/10 bg-black/30 px-1.5 py-1">
      <div className="text-[9px] uppercase tracking-wider text-parchment-200/45">{k}</div>
      <div className="eq text-[11.5px] text-parchment-50">{v}</div>
    </div>
  );
}

/* ───────────────── generic table ───────── */

function Table({ title, cols, rows, note }: { title: string; cols: string[]; rows: (readonly string[])[]; note?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/25">
      <div className="border-b border-white/10 px-3 py-2">
        <h3 className="font-display text-[12.5px] font-bold text-parchment-50">{title}</h3>
        {note && <p className="mt-0.5 text-[11px] leading-snug text-parchment-200/55">{note}</p>}
      </div>
      <div className="max-h-[52vh] overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 bg-obsidian-800/95 backdrop-blur">
            <tr>
              {cols.map((c) => (
                <th key={c} className="eq border-b border-white/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-parchment-200/60">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.join("|") + i} className="odd:bg-white/[0.02] hover:bg-spark-400/8">
                {r.map((cell, j) => (
                  <td key={j} className={`border-b border-white/5 px-2 py-1 text-[11.5px] ${j === 0 ? "text-parchment-50" : "eq text-parchment-200/75"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ───────────────── scientific calculator with sig-fig tracker ───────── */

export function Calculator() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const [formula, setFormula] = useState("");
  const [massOf, setMassOf] = useState("H₂SO₄");

  const apply = (a: number, b: number, o: string): number => {
    switch (o) {
      case "+": return a + b;
      case "−": return a - b;
      case "×": return a * b;
      case "÷": return b === 0 ? NaN : a / b;
      case "y^x": return Math.pow(a, b);
      default: return b;
    }
  };

  const fmtOut = (v: number): string => {
    if (!isFinite(v)) return "undefined";
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e9 || a < 1e-6)) return v.toExponential(8).replace(/0+e/, "e");
    return String(Number(v.toPrecision(12)));
  };

  const digit = (d: string) => {
    audio.play("click");
    setDisplay((cur) => {
      if (fresh) { setFresh(false); return d === "." ? "0." : d; }
      if (d === "." && cur.includes(".")) return cur;
      return cur === "0" && d !== "." ? d : cur + d;
    });
  };

  const setOperator = (o: string) => {
    audio.play("ui");
    const cur = parseFloat(display);
    if (acc !== null && op && !fresh) {
      const r = apply(acc, cur, op);
      setAcc(r);
      setDisplay(fmtOut(r));
      setFormula(`${fmtOut(r)} ${o}`);
    } else {
      setAcc(cur);
      setFormula(`${fmtOut(cur)} ${o}`);
    }
    setOp(o);
    setFresh(true);
  };

  const equals = () => {
    audio.play("glass");
    if (acc === null || !op) return;
    const r = apply(acc, parseFloat(display), op);
    setFormula(`${fmtOut(acc)} ${op} ${display} =`);
    setDisplay(fmtOut(r));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const unary = (fn: (v: number) => number, label: string) => {
    audio.play("zap");
    const v = parseFloat(display);
    const r = fn(v);
    setFormula(`${label}(${fmtOut(v)}) =`);
    setDisplay(fmtOut(r));
    setFresh(true);
  };

  const sigFigs = countSigFigs(display);
  const mm = molarMass(massOf);

  const keys: { label: string; act: () => void; tone?: string }[] = [
    { label: "AC", act: () => { setDisplay("0"); setAcc(null); setOp(null); setFormula(""); setFresh(true); }, tone: "vex" },
    { label: "±", act: () => setDisplay((d) => (d.startsWith("-") ? d.slice(1) : d === "0" ? d : "-" + d)) },
    { label: "π", act: () => { setDisplay(fmtOut(Math.PI)); setFresh(true); } },
    { label: "÷", act: () => setOperator("÷"), tone: "ember" },
    { label: "ln", act: () => unary(Math.log, "ln") },
    { label: "log", act: () => unary(Math.log10, "log") },
    { label: "eˣ", act: () => unary(Math.exp, "exp") },
    { label: "×", act: () => setOperator("×"), tone: "ember" },
    { label: "√", act: () => unary(Math.sqrt, "√") },
    { label: "1/x", act: () => unary((v) => 1 / v, "1/") },
    { label: "x²", act: () => unary((v) => v * v, "sqr") },
    { label: "−", act: () => setOperator("−"), tone: "ember" },
    { label: "10ˣ", act: () => unary((v) => Math.pow(10, v), "10^") },
    { label: "y^x", act: () => setOperator("y^x"), tone: "ember" },
    { label: "EE", act: () => setDisplay((d) => (d.includes("e") ? d : d + "e")) },
    { label: "+", act: () => setOperator("+"), tone: "ember" },
  ];

  return (
    <div className="grid gap-3 lg:grid-cols-[320px_1fr]">
      <div className="rounded-xl border border-white/12 bg-black/35 p-3">
        <div className="eq mb-1 h-4 text-right text-[11px] text-parchment-200/50">{formula}</div>
        <div className="eq mb-2 rounded-lg border border-spark-400/30 bg-black/60 px-3 py-2 text-right text-2xl font-bold text-spark-300">
          {display}
        </div>
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="rounded border border-gold-400/40 bg-gold-400/10 px-1.5 py-0.5 text-gold-400">
            sig figs: {sigFigs}
          </span>
          <span className="eq text-parchment-200/55">
            log sig-fig rule → mantissa digits = {sigFigs}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", "."].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => digit(d)}
              className={`rounded-lg border border-white/12 bg-black/40 py-2 text-[15px] font-semibold text-parchment-50 transition-all hover:border-spark-400/60 active:scale-95 ${d === "." ? "col-span-2" : ""}`}
            >
              {d}
            </button>
          ))}
          <button type="button" onClick={equals} className="col-span-2 rounded-lg border border-acid-400/50 bg-acid-400/15 py-2 text-[15px] font-bold text-acid-400 transition-all active:scale-95">
            =
          </button>
        </div>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
          {keys.map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={k.act}
              className={`rounded-lg border px-1 py-1.5 text-[11.5px] font-semibold transition-all active:scale-95 ${
                k.tone === "ember"
                  ? "border-ember-400/40 bg-ember-400/10 text-ember-400"
                  : k.tone === "vex"
                    ? "border-vex-400/40 bg-vex-400/10 text-vex-400"
                    : "border-white/12 bg-black/40 text-parchment-100/85 hover:border-white/30"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-parchment-200/50">
          No graphing solver here on purpose — the derivation is the point. The sig-fig tracker tells you how many
          digits you are allowed to report; the log rule reminds you that pH 2.70 carries two significant figures.
        </p>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl border border-white/10 bg-black/25 p-3">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/50">
            molar mass helper (any formula)
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={massOf}
              onChange={(e) => setMassOf(e.target.value)}
              className="eq w-48 rounded-lg border border-white/20 bg-black/50 px-2 py-1.5 text-[14px] text-parchment-50 outline-none focus:border-spark-400/70"
            />
            <span className="eq text-[15px] font-bold text-acid-400">{mm === null ? "unknown element symbol" : `${mm.toFixed(2)} g/mol`}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {["H₂SO₄", "Ca(OH)₂", "(NH₄)₂SO₄", "CuSO₄·5H₂O", "KMnO₄", "C₆H₁₂O₆", "Fe₂O₃", "CH₃COOH", "NaHCO₃"].map((f) => (
              <Btn key={f} small tone="ghost" onClick={() => setMassOf(f)}>{f}</Btn>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-parchment-200/50">
            Handles parentheses, hydrate dots and charges: CuSO₄·5H₂O → 249.7 g/mol.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/25 p-3">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/50">
            math helper · log / antilog / quadratic
          </div>
          <ul className="space-y-1 text-[12px] leading-relaxed text-parchment-100/80">
            <li className="eq">log(a·b) = log a + log b · log(a/b) = log a − log b · log aⁿ = n·log a</li>
            <li className="eq">ln x = 2.303 · log x · exp(ln x) = x · 10^(log x) = x</li>
            <li className="eq">ax² + bx + c = 0 → x = (−b ± √(b² − 4ac)) / 2a  (take the physically meaningful root)</li>
            <li className="eq">small-x check: if x / C₀ &lt; 0.05 the approximation C₀ − x ≈ C₀ is legitimate</li>
            <li className="eq">pH = −log[H⁺] · [H⁺] = 10^(−pH) · Kw = [H⁺][OH⁻] = 1.0 × 10⁻¹⁴ at 25 °C</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
