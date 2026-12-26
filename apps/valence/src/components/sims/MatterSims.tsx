"use client";

/* ════════════════════════════════════════════════════════════════════════
   ARC I matter labs: stoichiometry / limiting-reactant vessel (Ch.3),
   aqueous-solution micro view (Ch.4) and the drop-by-drop titrator (Ch.4).
   ════════════════════════════════════════════════════════════════════════ */

import { useCallback, useMemo, useRef, useState } from "react";
import {
  Btn,
  Readout,
  SimShell,
  Slider,
  arrow,
  atom,
  clear,
  dashed,
  grid,
  roundRectPath,
  text,
  useCanvasLoop,
  useGoals,
  type SimProps,
} from "./common";
import { SIM_GOALS } from "@/data/chapters/types";
import { audio } from "@/engine/audio";
import { fmt } from "@/engine/rng";

/* ─────────────────── 5. STOICHIOMETRY VESSEL (Ch.3) ────────────────────── */

interface RxnDef {
  eq: string;
  a: { f: string; mm: number; color: string; kind: "diatomic" | "mono" | "poly" };
  b: { f: string; mm: number; color: string; kind: "diatomic" | "mono" | "poly" };
  cA: number;
  cB: number;
  p: { f: string; mm: number; coef: number; color: string };
}

const RXNS: RxnDef[] = [
  {
    eq: "N₂ + 3 H₂ → 2 NH₃",
    a: { f: "N₂", mm: 28.02, color: "#4d8dff", kind: "diatomic" },
    b: { f: "H₂", mm: 2.016, color: "#e8eef7", kind: "diatomic" },
    cA: 1, cB: 3,
    p: { f: "NH₃", mm: 17.03, coef: 2, color: "#b6f24c" },
  },
  {
    eq: "2 H₂ + O₂ → 2 H₂O",
    a: { f: "H₂", mm: 2.016, color: "#e8eef7", kind: "diatomic" },
    b: { f: "O₂", mm: 32.0, color: "#ff6b5a", kind: "diatomic" },
    cA: 2, cB: 1,
    p: { f: "H₂O", mm: 18.02, coef: 2, color: "#37cdf2" },
  },
  {
    eq: "CH₄ + 2 O₂ → CO₂ + 2 H₂O",
    a: { f: "CH₄", mm: 16.04, color: "#3ddbd9", kind: "poly" },
    b: { f: "O₂", mm: 32.0, color: "#ff6b5a", kind: "diatomic" },
    cA: 1, cB: 2,
    p: { f: "CO₂", mm: 44.01, coef: 1, color: "#ffcf5c" },
  },
  {
    eq: "Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂",
    a: { f: "Fe₂O₃", mm: 159.7, color: "#e0913f", kind: "poly" },
    b: { f: "CO", mm: 28.01, color: "#c6ced9", kind: "diatomic" },
    cA: 1, cB: 3,
    p: { f: "Fe", mm: 55.85, coef: 2, color: "#dfe6ef" },
  },
  {
    eq: "2 Mg + O₂ → 2 MgO",
    a: { f: "Mg", mm: 24.31, color: "#dfe6ef", kind: "mono" },
    b: { f: "O₂", mm: 32.0, color: "#ff6b5a", kind: "diatomic" },
    cA: 2, cB: 1,
    p: { f: "MgO", mm: 40.3, coef: 2, color: "#f7efe0" },
  },
];

interface Particle {
  x: number; y: number; vx: number; vy: number; kind: "a" | "b" | "p"; flash: number;
}

export function VesselSim({ onGoal }: SimProps) {
  const [rxnIndex, setRxnIndex] = useState(0);
  const [molesA, setMolesA] = useState(1.5);
  const [molesB, setMolesB] = useState(6.0);
  const [actualMass, setActualMass] = useState(20);
  const [guessLimit, setGuessLimit] = useState<"a" | "b" | null>(null);
  const [guessExcess, setGuessExcess] = useState("");
  const [guessYield, setGuessYield] = useState("");
  const goals = useGoals("vessel", onGoal);
  const rxn = RXNS[rxnIndex];

  const extA = molesA / rxn.cA;
  const extB = molesB / rxn.cB;
  const limiting: "a" | "b" = extA <= extB ? "a" : "b";
  const extent = Math.min(extA, extB);
  const productMol = extent * rxn.p.coef;
  const productMass = productMol * rxn.p.mm;
  const leftoverA = Math.max(0, molesA - extent * rxn.cA);
  const leftoverB = Math.max(0, molesB - extent * rxn.cB);
  const leftover = limiting === "a" ? leftoverB : leftoverA;
  const leftoverSpecies = limiting === "a" ? rxn.b.f : rxn.a.f;
  const pctYield = productMass > 0 ? (actualMass / productMass) * 100 : 0;

  const p = useRef({ nA: 1.5, nB: 6, limiting: "a" as "a" | "b", extent: 0, target: 0 });
  p.current.nA = molesA;
  p.current.nB = molesB;
  p.current.limiting = limiting;
  p.current.target = extent;
  const parts = useRef<Particle[]>([]);
  const anim = useRef(0);

  const checkLimit = useCallback(
    (g: "a" | "b") => {
      setGuessLimit(g);
      if (g === limiting) {
        goals.fire(SIM_GOALS.vessel[0]);
        audio.play("success");
      } else audio.play("fail");
    },
    [limiting, goals],
  );

  const checkExcess = useCallback(() => {
    const v = parseFloat(guessExcess);
    if (!isNaN(v) && Math.abs(v - leftover) / Math.max(leftover, 1e-6) < 0.04) {
      goals.fire(SIM_GOALS.vessel[1]);
      audio.play("success");
    } else audio.play("fail");
  }, [guessExcess, leftover, goals]);

  const checkYield = useCallback(() => {
    const v = parseFloat(guessYield);
    if (!isNaN(v) && Math.abs(v - pctYield) < 1.0) {
      goals.fire(SIM_GOALS.vessel[2]);
      audio.play("success");
    } else audio.play("fail");
  }, [guessYield, pctYield, goals]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#070a11");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const s = p.current;
      anim.current += dt;
      // ease the reaction extent toward the stoichiometric answer
      s.extent += (s.target - s.extent) * Math.min(1, dt * 1.6);

      const vx = 24, vy = 30, vw = w - 48, vh = h - 96;
      ctx.strokeStyle = "rgba(140,232,255,0.3)";
      ctx.lineWidth = 2;
      roundRectPath(ctx, vx, vy, vw, vh, 16);
      ctx.stroke();
      ctx.fillStyle = "rgba(55,205,242,0.03)";
      ctx.fill();
      text(ctx, "REACTION VESSEL", vx + 10, vy - 10, 10, "#8ce8ff", "left", 700);
      text(ctx, rxn.eq, vx + vw - 10, vy - 10, 12, "#ffcf5c", "right", 700);

      // desired particle counts (scaled so max ~ 46 dots)
      const scale = 46 / Math.max(6, s.nA + s.nB);
      const nAleft = Math.round((s.nA - s.extent * rxn.cA) * scale);
      const nBleft = Math.round((s.nB - s.extent * rxn.cB) * scale);
      const nP = Math.round(s.extent * rxn.p.coef * scale);
      const want = [...Array(Math.max(0, nAleft)).fill("a"), ...Array(Math.max(0, nBleft)).fill("b"), ...Array(Math.max(0, nP)).fill("p")] as ("a" | "b" | "p")[];
      while (parts.current.length < want.length)
        parts.current.push({
          x: vx + 20 + Math.random() * (vw - 40),
          y: vy + 20 + Math.random() * (vh - 40),
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          kind: want[parts.current.length],
          flash: 0,
        });
      while (parts.current.length > want.length) parts.current.pop();
      parts.current.forEach((pt, i) => {
        if (pt.kind !== want[i]) {
          pt.kind = want[i];
          pt.flash = 1;
          audio.play("bubble");
        }
      });

      for (const pt of parts.current) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.x < vx + 12 || pt.x > vx + vw - 12) { pt.vx *= -1; pt.x = Math.max(vx + 12, Math.min(vx + vw - 12, pt.x)); }
        if (pt.y < vy + 12 || pt.y > vy + vh - 12) { pt.vy *= -1; pt.y = Math.max(vy + 12, Math.min(vy + vh - 12, pt.y)); }
        pt.flash = Math.max(0, pt.flash - dt * 1.4);
        const def = pt.kind === "a" ? rxn.a : pt.kind === "b" ? rxn.b : null;
        const col = pt.kind === "p" ? rxn.p.color : def ? def.color : "#fff";
        const rr = pt.kind === "p" ? 7 : 6;
        if (pt.flash > 0) {
          ctx.strokeStyle = `rgba(255,255,255,${pt.flash})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, rr + 8 * (1 - pt.flash), 0, Math.PI * 2);
          ctx.stroke();
        }
        if (pt.kind !== "p" && def?.kind === "diatomic") {
          const ang = Math.atan2(pt.vy, pt.vx);
          atom(ctx, pt.x - Math.cos(ang) * 4, pt.y - Math.sin(ang) * 4, 4.2, col, undefined, 0.5);
          atom(ctx, pt.x + Math.cos(ang) * 4, pt.y + Math.sin(ang) * 4, 4.2, col, undefined, 0.5);
        } else if (pt.kind === "p") {
          atom(ctx, pt.x, pt.y, rr, col, undefined, 0.9);
          atom(ctx, pt.x - 5, pt.y + 4, 3, "#e8eef7", undefined, 0.4);
          atom(ctx, pt.x + 5, pt.y + 4, 3, "#e8eef7", undefined, 0.4);
        } else {
          atom(ctx, pt.x, pt.y, rr, col, undefined, 0.7);
        }
      }

      // legend
      const ly = vy + vh + 22;
      let lx = vx + 4;
      const legend: [string, string][] = [
        [`${rxn.a.f} remaining`, fmt(molesA - extent * rxn.cA, 3) + " mol"],
        [`${rxn.b.f} remaining`, fmt(molesB - extent * rxn.cB, 3) + " mol"],
        [`${rxn.p.f} produced`, fmt(productMol, 3) + " mol"],
        [`theoretical mass`, fmt(productMass, 3) + " g"],
      ];
      legend.forEach(([k, v]) => {
        text(ctx, `${k}: `, lx, ly, 11, "#b9a077");
        const wk = ctx.measureText(`${k}: `).width;
        text(ctx, v, lx + wk, ly, 11, "#f7efe0", "left", 700);
        lx += wk + ctx.measureText(v).width + 22;
      });
      text(
        ctx,
        `LIMITING = ${limiting === "a" ? rxn.a.f : rxn.b.f}   (extent ξ = ${fmt(extent, 3)} mol reaction)`,
        vx + 4,
        ly + 20,
        12,
        limiting === "a" ? "#ff8a4c" : "#8ce8ff",
        "left",
        700,
      );
      const barW = vw - 20;
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      ctx.fillRect(vx + 10, vy + vh - 22, barW, 10);
      ctx.fillStyle = limiting === "a" ? "#ff8a4c" : "#8ce8ff";
      ctx.fillRect(vx + 10, vy + vh - 22, barW * Math.min(1, extent / Math.max(s.nA / rxn.cA, 1e-6)), 10);
      text(ctx, "reaction progress →", vx + 10, vy + vh - 28, 9, "#b9a077");
    },
    [rxn, molesA, molesB, extent, productMol, productMass, limiting],
  );

  const loop = useCanvasLoop(draw, () => {
    parts.current = [];
    anim.current = 0;
  });

  return (
    <SimShell
      sim="vessel"
      title="Stoichiometry Vessel — limiting reactant, excess & yield"
      chapter="Ch.3"
      macro="You pour two reagents into a vessel; the bubbling stops while one jar is still half full. That leftover is the excess reagent, and the stopped bubbling sets your maximum product."
      symbolic={`ξ = n/${"{coef}"} for each reactant · ξ_limit = min(n_A/a, n_B/b) · n_product = ξ_limit × coef · % yield = actual/theoretical × 100`}
      micro="Molecules cannot react 1:1 with a 1:3 recipe. Every NH₃ needs one N₂ and three H₂ — the moment H₂ runs dry the N₂ simply bounces around unused."
      goalNames={["Name the limiting reactant", "Report the leftover excess (mol)", "Compute % yield"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Atom economy asks a different question: what fraction of the reactant MASS ends up in the desired product? High yield with poor atom economy still wastes the planet."
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {RXNS.map((r, i) => (
              <Btn key={r.eq} small tone="ghost" active={i === rxnIndex} onClick={() => { setRxnIndex(i); parts.current = []; }}>
                {r.eq}
              </Btn>
            ))}
          </div>
          <Slider label={`moles ${rxn.a.f}`} value={molesA} min={0} max={12} step={0.1} unit="mol" digits={1} onChange={setMolesA} accent={rxn.a.color} />
          <Slider label={`moles ${rxn.b.f}`} value={molesB} min={0} max={12} step={0.1} unit="mol" digits={1} onChange={setMolesB} accent={rxn.b.color} />
          <Slider label="Mass actually isolated" value={actualMass} min={0} max={Math.max(40, productMass * 1.2)} step={0.1} unit="g" digits={1} onChange={setActualMass} accent="#b6f24c" />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">Limiting?</span>
            <Btn tone="ember" active={guessLimit === "a"} onClick={() => checkLimit("a")}>{rxn.a.f}</Btn>
            <Btn tone="spark" active={guessLimit === "b"} onClick={() => checkLimit("b")}>{rxn.b.f}</Btn>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <input
              value={guessExcess}
              onChange={(e) => setGuessExcess(e.target.value)}
              placeholder={`leftover ${leftoverSpecies} (mol)`}
              className="eq w-40 rounded border border-white/15 bg-black/40 px-2 py-1 text-[12px] text-parchment-50 outline-none focus:border-spark-400/60"
            />
            <Btn tone="acid" onClick={checkExcess}>check excess</Btn>
            <input
              value={guessYield}
              onChange={(e) => setGuessYield(e.target.value)}
              placeholder="% yield"
              className="eq w-28 rounded border border-white/15 bg-black/40 px-2 py-1 text-[12px] text-parchment-50 outline-none focus:border-spark-400/60"
            />
            <Btn tone="acid" onClick={checkYield}>check yield</Btn>
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="ξ from A" value={`${fmt(extA, 3)} mol`} tone={limiting === "a" ? "#ff8a4c" : "#8ce8ff"} />
          <Readout label="ξ from B" value={`${fmt(extB, 3)} mol`} tone={limiting === "b" ? "#ff8a4c" : "#8ce8ff"} />
          <Readout label={`Excess ${leftoverSpecies}`} value={`${fmt(leftover, 3)} mol`} tone="#b6f24c" />
          <Readout label="Theoretical" value={`${fmt(productMass, 3)} g`} tone="#ffcf5c" />
          <Readout label="% yield" value={`${fmt(pctYield, 3)} %`} tone="#f7efe0" />
          <Readout label="Product" value={`${fmt(productMol, 3)} mol ${rxn.p.f}`} tone="#b6f24c" />
        </>
      }
    />
  );
}

/* ──────────────── 6. AQUEOUS SOLUTIONS MICRO VIEW (Ch.4) ───────────────── */

const ION_PAIRS: { cation: string; anion: string; product: string; insoluble: boolean; net: string }[] = [
  { cation: "Ag⁺", anion: "Cl⁻", product: "AgCl(s)", insoluble: true, net: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)" },
  { cation: "Pb²⁺", anion: "I⁻", product: "PbI₂(s)", insoluble: true, net: "Pb²⁺(aq) + 2I⁻(aq) → PbI₂(s)" },
  { cation: "Ba²⁺", anion: "SO₄²⁻", product: "BaSO₄(s)", insoluble: true, net: "Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)" },
  { cation: "Ca²⁺", anion: "CO₃²⁻", product: "CaCO₃(s)", insoluble: true, net: "Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)" },
  { cation: "Fe³⁺", anion: "OH⁻", product: "Fe(OH)₃(s)", insoluble: true, net: "Fe³⁺(aq) + 3OH⁻(aq) → Fe(OH)₃(s)" },
  { cation: "Na⁺", anion: "NO₃⁻", product: "NaNO₃(aq)", insoluble: false, net: "no reaction — all ions remain spectator ions" },
  { cation: "K⁺", anion: "Cl⁻", product: "KCl(aq)", insoluble: false, net: "no reaction — all ions remain spectator ions" },
];

const ION_COLOR: Record<string, string> = {
  "Ag⁺": "#dfe6ef", "Pb²⁺": "#9fb3c8", "Ba²⁺": "#b6f24c", "Ca²⁺": "#ffcf5c", "Fe³⁺": "#e0913f",
  "Na⁺": "#b8c4d9", "K⁺": "#c9a7ff", "Cl⁻": "#7dff8a", "I⁻": "#c9a7ff", "SO₄²⁻": "#ffc93c",
  "CO₃²⁻": "#3ddbd9", "OH⁻": "#ff6b5a", "NO₃⁻": "#4d8dff",
};

interface Ion { x: number; y: number; vx: number; vy: number; id: string; settled: boolean; }

export function PrecipSim({ onGoal }: SimProps) {
  const [pairIdx, setPairIdx] = useState(0);
  const [mixed, setMixed] = useState(false);
  const [dissolving, setDissolving] = useState(false);
  const [netGuess, setNetGuess] = useState<number | null>(null);
  const goals = useGoals("precip", onGoal);
  const pair = ION_PAIRS[pairIdx];
  const ions = useRef<Ion[]>([]);
  const crystal = useRef<{ x: number; y: number }[]>([]);

  const setup = useCallback(() => {
    ions.current = [];
    crystal.current = [];
    setMixed(false);
    setDissolving(false);
  }, []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05080e");
      grid(ctx, w, h, 40, "rgba(55,205,242,0.05)");
      const bx = 22, by = 26, bw = w - 44, bh = h - 70;
      ctx.strokeStyle = "rgba(140,232,255,0.3)";
      ctx.lineWidth = 2;
      roundRectPath(ctx, bx, by, bw, bh, 10);
      ctx.stroke();
      const wg = ctx.createLinearGradient(0, by, 0, by + bh);
      wg.addColorStop(0, "rgba(55,205,242,0.10)");
      wg.addColorStop(1, "rgba(20,70,110,0.22)");
      ctx.fillStyle = wg;
      ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);

      const half = mixed ? bw : bw / 2;
      if (!mixed) {
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        dashed(ctx, true);
        ctx.beginPath();
        ctx.moveTo(bx + bw / 2, by);
        ctx.lineTo(bx + bw / 2, by + bh);
        ctx.stroke();
        dashed(ctx, false);
        text(ctx, `${pair.cation} solution`, bx + 10, by + 16, 10, ION_COLOR[pair.cation] ?? "#fff");
        text(ctx, `${pair.anion} solution`, bx + bw / 2 + 10, by + 16, 10, ION_COLOR[pair.anion] ?? "#fff");
      } else {
        text(ctx, `mixed · product: ${pair.product}`, bx + 10, by + 16, 11, pair.insoluble ? "#b6f24c" : "#8ce8ff", "left", 700);
      }

      // water molecules with dipole orientation
      for (let i = 0; i < 26; i++) {
        const x = bx + 14 + ((i * 71 + t * 12) % (half - 24));
        const y = by + 30 + ((i * 43 + Math.sin(t + i) * 12) % (bh - 50));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 0.8 + i) * 0.5);
        atom(ctx, 0, 0, 4, "#ff6b5a", undefined, 0.25);
        atom(ctx, -5, -3.5, 2.4, "#e8eef7", undefined, 0.2);
        atom(ctx, 5, -3.5, 2.4, "#e8eef7", undefined, 0.2);
        ctx.restore();
      }

      // ions
      const wantCations = 9, wantAnions = 9;
      while (ions.current.length < wantCations + wantAnions) {
        const idx = ions.current.length;
        const isCat = idx < wantCations;
        ions.current.push({
          x: isCat ? bx + 20 + Math.random() * (bw / 2 - 40) : bx + bw / 2 + 20 + Math.random() * (bw / 2 - 40),
          y: by + 40 + Math.random() * (bh - 80),
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          id: isCat ? pair.cation : pair.anion,
          settled: false,
        });
      }
      const spectators = ["Na⁺", "NO₃⁻", "K⁺", "Cl⁻"];
      for (const ion of ions.current) {
        const reactantIon = ion.id === pair.cation || ion.id === pair.anion;
        const formsSolid = mixed && pair.insoluble && reactantIon;
        if (formsSolid) {
          // drift toward the growing crystal at the bottom centre
          const tx = bx + bw / 2, ty = by + bh - 22;
          ion.vx += (tx - ion.x) * 1.6 * dt;
          ion.vy += (ty - ion.y) * 1.6 * dt + 26 * dt;
          ion.vx *= 0.94;
          ion.vy *= 0.94;
          if (Math.hypot(ion.x - tx, ion.y - ty) < 14 && !ion.settled) {
            ion.settled = true;
            crystal.current.push({ x: tx + (Math.random() - 0.5) * 44, y: ty - crystal.current.length * 1.3 });
            audio.play("glass");
          }
        } else {
          ion.vx += (Math.random() - 0.5) * 60 * dt;
          ion.vy += (Math.random() - 0.5) * 60 * dt;
          ion.vx = Math.max(-50, Math.min(50, ion.vx * 0.995));
          ion.vy = Math.max(-50, Math.min(50, ion.vy * 0.995));
        }
        ion.x += ion.vx * dt;
        ion.y += ion.vy * dt;
        const lim = mixed ? bw : ion.id === pair.cation ? bw / 2 : bw;
        const off = mixed || ion.id === pair.cation ? bx : bx + bw / 2;
        if (ion.x < off + 10 || ion.x > off + lim - 10) { ion.vx *= -1; ion.x = Math.max(off + 10, Math.min(off + lim - 10, ion.x)); }
        if (ion.y < by + 26 || ion.y > by + bh - 10) { ion.vy *= -1; ion.y = Math.max(by + 26, Math.min(by + bh - 10, ion.y)); }

        if (ion.settled) continue;
        const col = ION_COLOR[ion.id] ?? "#ffffff";
        const rr = ion.id.includes("²") || ion.id.includes("³") ? 8 : 6.5;
        // hydration shell: water dipoles orienting δ− toward cations
        ctx.strokeStyle = `rgba(140,232,255,${0.35 + 0.2 * Math.sin(t * 3 + ion.x)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ion.x, ion.y, rr + 7, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 4; k++) {
          const ang = t * 0.7 + (k * Math.PI) / 2;
          const hx = ion.x + Math.cos(ang) * (rr + 7);
          const hy = ion.y + Math.sin(ang) * (rr + 7);
          ctx.fillStyle = ion.id.endsWith("⁻") || ion.id.endsWith("²⁻") || ion.id.endsWith("³⁻") ? "#e8eef7" : "#ff6b5a";
          ctx.beginPath();
          ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        atom(ctx, ion.x, ion.y, rr, col, undefined, 0.8);
        ctx.fillStyle = "rgba(6,9,16,0.9)";
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ion.id.replace("⁺", "+").replace("²⁺", "2+").replace("³⁺", "3+").replace("⁻", "-").replace("²⁻", "2-"), ion.x, ion.y);
      }

      // crystal lattice pile
      ctx.save();
      ctx.shadowColor = "#b6f24c";
      ctx.shadowBlur = 14;
      crystal.current.forEach((c, i) => {
        const gx = bx + bw / 2 - 26 + ((i * 13) % 52);
        const gy = by + bh - 12 - Math.floor(i / 4) * 9;
        atom(ctx, gx, gy, 4.4, i % 2 ? ION_COLOR[pair.cation] ?? "#fff" : ION_COLOR[pair.anion] ?? "#fff", undefined, 0.7);
      });
      ctx.restore();
      if (crystal.current.length > 4)
        text(ctx, `${pair.product} lattice growing — spectators stay dissolved`, bx + bw / 2, by + bh + 16, 10, "#b6f24c", "center");

      text(ctx, pair.net, bx + 4, by + bh + 34, 11, "#ffcf5c");
      if (dissolving) {
        text(ctx, "dissolving: ion–dipole forces beat lattice energy → hydration shells peel ions off the surface", bx + 4, h - 10, 10, "#8ce8ff");
        goals.fire(SIM_GOALS.precip[0]);
      }
      if (mixed && pair.insoluble && crystal.current.length > 3) goals.fire(SIM_GOALS.precip[1]);
      void spectators;
    },
    [pair, mixed, dissolving, goals],
  );

  const loop = useCanvasLoop(draw, setup);
  const options = useMemo(() => {
    const wrong = ION_PAIRS.filter((p, i) => i !== pairIdx).slice(0, 2);
    return [pair.net, wrong[0].net, wrong[1].net];
  }, [pairIdx, pair.net]);

  return (
    <SimShell
      sim="precip"
      title="Aqueous Solutions — hydration shells, spectators & the birth of a precipitate"
      chapter="Ch.4"
      macro="Two clear solutions meet and a cloud of white solid blooms, then snows to the bottom of the beaker (AgCl) — or nothing at all happens (Na⁺ + NO₃⁻)."
      symbolic="molecular → complete ionic → NET ionic: delete the spectator ions that appear unchanged on both sides."
      micro="Water is a bent dipole. Its δ− oxygen cages cations, its δ+ hydrogens cage anions; when the ion–dipole pull cannot beat the lattice energy, the pair drops out as a crystal."
      goalNames={["Watch ion–dipole hydration", "Grow a precipitate lattice", "Pick the net ionic equation"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Solubility rules are not memorised lists — they are lattice energy vs. hydration energy. Small, doubly charged ions (Ba²⁺/SO₄²⁻) win the lattice game and fall out."
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {ION_PAIRS.map((ip, i) => (
              <Btn key={ip.product} small tone="ghost" active={i === pairIdx} onClick={() => { setPairIdx(i); setup(); }}>
                {ip.cation} + {ip.anion}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Btn tone="acid" onClick={() => { setMixed(true); audio.play("bubble"); }}>
              ⚗ Pour & mix
            </Btn>
            <Btn tone="spark" onClick={() => setDissolving((d) => !d)}>
              💧 Drop in a crystal (hydration)
            </Btn>
            <Btn tone="ghost" onClick={setup}>⟲ reset beaker</Btn>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">Net ionic</span>
            {options.map((o, i) => (
              <Btn
                key={o + i}
                small
                tone={netGuess === i ? (o === pair.net ? "acid" : "ember") : "ghost"}
                onClick={() => {
                  setNetGuess(i);
                  if (o === pair.net) { goals.fire(SIM_GOALS.precip[2]); audio.play("success"); }
                  else audio.play("fail");
                }}
              >
                {o.length > 34 ? o.slice(0, 32) + "…" : o}
              </Btn>
            ))}
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Product" value={pair.product} tone={pair.insoluble ? "#b6f24c" : "#8ce8ff"} />
          <Readout label="State" value={mixed ? "mixed" : "separated"} tone="#ffcf5c" />
          <Readout label="Lattice units" value={String(crystal.current.length)} tone="#f7efe0" />
          <Readout label="Spectators" value={pair.insoluble ? "cation/anion partners" : "everyone"} tone="#b9a077" />
        </>
      }
    />
  );
}

/* ─────────────────────── 7. TITRATION SIMULATOR (Ch.4) ─────────────────── */

interface TitrationDef {
  analyte: string;
  analyteKind: "strong-acid" | "weak-acid" | "strong-base";
  ka: number;
  molarity: number | null; // null → unknown to be determined
  volumeMl: number;
  titrant: string;
  titrantKind: "strong-base" | "strong-acid";
  titrantM: number;
  indicator: { name: string; lo: number; hi: number; acid: string; base: string };
}

const TITRATIONS: TitrationDef[] = [
  {
    analyte: "HCl", analyteKind: "strong-acid", ka: 1e7, molarity: null, volumeMl: 25.0,
    titrant: "NaOH", titrantKind: "strong-base", titrantM: 0.1,
    indicator: { name: "phenolphthalein", lo: 8.3, hi: 10.0, acid: "#e8eef7", base: "#ff5fa2" },
  },
  {
    analyte: "CH₃COOH", analyteKind: "weak-acid", ka: 1.8e-5, molarity: null, volumeMl: 25.0,
    titrant: "NaOH", titrantKind: "strong-base", titrantM: 0.1,
    indicator: { name: "phenolphthalein", lo: 8.3, hi: 10.0, acid: "#e8eef7", base: "#ff5fa2" },
  },
  {
    analyte: "NH₃", analyteKind: "strong-base", ka: 1.8e-5, molarity: null, volumeMl: 25.0,
    titrant: "HCl", titrantKind: "strong-acid", titrantM: 0.1,
    indicator: { name: "methyl red", lo: 4.2, hi: 6.3, acid: "#ff5a5a", base: "#ffd166" },
  },
  {
    analyte: "H₂SO₄", analyteKind: "strong-acid", ka: 1e7, molarity: null, volumeMl: 20.0,
    titrant: "NaOH", titrantKind: "strong-base", titrantM: 0.1,
    indicator: { name: "phenolphthalein", lo: 8.3, hi: 10.0, acid: "#e8eef7", base: "#ff5fa2" },
  },
];

const PROTON_FACTOR = [1, 2]; // HCl = 1 H⁺, H₂SO₄ = 2 H⁺

function pHat(def: TitrationDef, addedMl: number, analyteM: number): number {
  const prot = def.analyte === "H₂SO₄" ? PROTON_FACTOR[1] : PROTON_FACTOR[0];
  const nAnalyte = analyteM * (def.volumeMl / 1000) * (def.analyteKind === "strong-base" ? 1 : prot);
  const nTitrant = def.titrantM * (addedMl / 1000);
  const totalV = (def.volumeMl + addedMl) / 1000;
  const eqMl = (nAnalyte / def.titrantM) * 1000;

  if (def.analyteKind === "strong-acid") {
    if (Math.abs(addedMl - eqMl) < 1e-9) return 7;
    if (addedMl < eqMl) {
      const h = (nAnalyte - nTitrant) / totalV;
      return -Math.log10(Math.max(h, 1e-14));
    }
    const oh = (nTitrant - nAnalyte) / totalV;
    return 14 + Math.log10(Math.max(oh, 1e-14));
  }
  if (def.analyteKind === "weak-acid") {
    const ka = def.ka;
    if (addedMl <= 0) {
      const ca = nAnalyte / totalV;
      return 0.5 * (-Math.log10(ka) - Math.log10(ca));
    }
    if (Math.abs(addedMl - eqMl) < 0.02) {
      // hydrolysis of the conjugate base: pH = 14 − ½(pKb − log C_b)
      const cb = nAnalyte / totalV;
      const kb = 1e-14 / ka;
      return 14 - 0.5 * (-Math.log10(kb) - Math.log10(cb));
    }
    if (addedMl < eqMl) {
      const ratio = nTitrant / (nAnalyte - nTitrant);
      return -Math.log10(ka) + Math.log10(Math.max(ratio, 1e-6));
    }
    const oh = (nTitrant - nAnalyte) / totalV;
    return 14 + Math.log10(Math.max(oh, 1e-14));
  }
  // weak base titrated with strong acid
  const kb = 1e-14 / def.ka;
  if (addedMl <= 0) {
    const cb = nAnalyte / totalV;
    return 14 - 0.5 * (-Math.log10(kb) - Math.log10(cb));
  }
  if (Math.abs(addedMl - eqMl) < 0.02) {
    const ca = nAnalyte / totalV;
    return 0.5 * (-Math.log10(1e-14 / kb) - Math.log10(ca));
  }
  if (addedMl < eqMl) {
    // buffer region: pOH = pKb + log([BH⁺]/[B]) → pH = 14 − pOH
    const ratio = nTitrant / Math.max(nAnalyte - nTitrant, 1e-9);
    const poh = -Math.log10(kb) + Math.log10(ratio);
    return 14 - poh;
  }
  const h = (nTitrant - nAnalyte) / totalV;
  return -Math.log10(Math.max(h, 1e-14));
}

export function TitrationSim({ onGoal }: SimProps) {
  const [defIdx, setDefIdx] = useState(0);
  const def = TITRATIONS[defIdx];
  const trueM = useMemo(() => 0.05 + (defIdx * 0.037) % 0.14, [defIdx]);
  const prot = def.analyte === "H₂SO₄" ? 2 : 1;
  const eqMl = (trueM * prot * def.volumeMl) / def.titrantM;
  const [added, setAdded] = useState(0);
  const [dripping, setDripping] = useState(false);
  const [guessM, setGuessM] = useState("");
  const [indicatorPick, setIndicatorPick] = useState<number | null>(null);
  const goals = useGoals("titration", onGoal);
  const dropRef = useRef(0);

  const pH = pHat(def, added, trueM);
  const indColor = pH < def.indicator.lo ? def.indicator.acid : pH > def.indicator.hi ? def.indicator.base : "#e8b6d0";

  const p = useRef({ added: 0, pH: 7, dripping: false, color: "#e8eef7" });
  p.current.added = added;
  p.current.pH = pH;
  p.current.dripping = dripping;
  p.current.color = indColor;
  const curve = useRef<{ v: number; ph: number }[]>([]);

  const addDrop = useCallback(
    (ml = 0.1) => {
      setAdded((a) => Math.min(eqMl * 1.6 + 10, a + ml));
      audio.play("drop");
    },
    [eqMl],
  );

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#06080e");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const s = p.current;
      if (s.dripping) {
        dropRef.current += dt;
        if (dropRef.current > 0.16) {
          dropRef.current = 0;
          setAdded((a) => {
            const na = a + 0.1;
            if (na > eqMl * 1.6 + 10) setDripping(false);
            return Math.min(eqMl * 1.6 + 10, na);
          });
          audio.play("drop");
        }
      }
      curve.current = curve.current.filter((c) => Math.abs(c.v - s.added) > 0.04);
      curve.current.push({ v: s.added, ph: s.pH });
      if (curve.current.length > 900) curve.current.splice(0, curve.current.length - 900);

      /* burette */
      const bx = 40, bw = 26, bTop = 24, bBot = h * 0.5;
      ctx.strokeStyle = "rgba(180,230,255,0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, bTop, bw, bBot - bTop);
      const fillFrac = Math.max(0, 1 - s.added / 60);
      ctx.fillStyle = "rgba(125,255,138,0.28)";
      ctx.fillRect(bx + 2, bTop + (bBot - bTop) * (1 - fillFrac), bw - 4, (bBot - bTop) * fillFrac);
      for (let i = 0; i <= 12; i++) {
        const y = bTop + (i * (bBot - bTop)) / 12;
        ctx.strokeStyle = "rgba(255,255,255,0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + bw, y);
        ctx.lineTo(bx + bw - (i % 2 ? 5 : 9), y);
        ctx.stroke();
      }
      text(ctx, `${def.titrant} ${def.titrantM.toFixed(3)} M`, bx - 6, bTop - 8, 10, "#b6f24c");
      text(ctx, `${s.added.toFixed(2)} mL`, bx + bw + 8, bTop + 14, 11, "#ffcf5c", "left", 700);
      // falling drop
      if (s.dripping) {
        const dy = bBot + ((t * 260) % (h * 0.28));
        ctx.fillStyle = "#b6f24c";
        ctx.beginPath();
        ctx.ellipse(bx + bw / 2, dy, 3, 4.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      /* flask */
      const fx = bx + bw / 2, fy = h * 0.62, fr = Math.min(80, w * 0.16);
      ctx.strokeStyle = "rgba(180,230,255,0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy - 46);
      ctx.lineTo(fx - 9, fy - 20);
      ctx.bezierCurveTo(fx - fr, fy + 6, fx - fr, fy + fr * 0.9, fx, fy + fr * 0.9);
      ctx.bezierCurveTo(fx + fr, fy + fr * 0.9, fx + fr, fy + 6, fx + 9, fy - 20);
      ctx.lineTo(fx + 9, fy - 46);
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy - 4);
      ctx.bezierCurveTo(fx - fr + 4, fy + 10, fx - fr + 4, fy + fr * 0.86, fx, fy + fr * 0.86);
      ctx.bezierCurveTo(fx + fr - 4, fy + fr * 0.86, fx + fr - 4, fy + 10, fx + 9, fy - 4);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      // swirl + ions
      for (let i = 0; i < 22; i++) {
        const ang = t * 1.6 + i;
        const rr = 8 + ((i * 13) % (fr * 0.72));
        const x = fx + Math.cos(ang) * rr * 0.9;
        const y = fy + fr * 0.35 + Math.sin(ang * 1.3) * rr * 0.4;
        atom(ctx, x, y, 2.6, i % 3 === 0 ? "#e8eef7" : i % 3 === 1 ? "#ff6b5a" : "#4d8dff", undefined, 0.4);
      }
      text(ctx, `${def.analyte} ${def.volumeMl.toFixed(1)} mL + ${def.indicator.name}`, fx, fy + fr + 20, 10, "#8ce8ff", "center");

      /* pH curve panel */
      const gx = fx + fr + 30, gy = 30, gw = Math.max(140, w - gx - 18), gh = h - 90;
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.strokeRect(gx, gy, gw, gh);
      const maxV = Math.max(30, eqMl * 1.6);
      for (let ph = 0; ph <= 14; ph += 2) {
        const y = gy + gh - (ph / 14) * gh;
        dashed(ctx, ph === 7);
        ctx.strokeStyle = ph === 7 ? "rgba(255,207,92,0.4)" : "rgba(255,255,255,0.08)";
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + gw, y);
        ctx.stroke();
        dashed(ctx, false);
        text(ctx, String(ph), gx - 4, y + 3, 9, "#b9a077", "right");
      }
      ctx.strokeStyle = "#37cdf2";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#37cdf2";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      curve.current.forEach((c, i) => {
        const x = gx + (c.v / maxV) * gw;
        const y = gy + gh - (Math.max(0, Math.min(14, c.ph)) / 14) * gh;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.shadowBlur = 0;
      const curX = gx + (s.added / maxV) * gw;
      const curY = gy + gh - (Math.max(0, Math.min(14, s.pH)) / 14) * gh;
      atom(ctx, curX, curY, 4, "#ff4d6d", undefined, 1.4);
      text(ctx, "pH", gx + 4, gy - 8, 10, "#37cdf2", "left", 700);
      text(ctx, `mL ${def.titrant}`, gx + gw, gy + gh + 14, 9, "#b9a077", "right");
      const eqX = gx + (eqMl / maxV) * gw;
      dashed(ctx, true);
      ctx.strokeStyle = "rgba(182,242,76,0.6)";
      ctx.beginPath();
      ctx.moveTo(eqX, gy);
      ctx.lineTo(eqX, gy + gh);
      ctx.stroke();
      dashed(ctx, false);
      text(ctx, "equivalence", eqX + 3, gy + 12, 9, "#b6f24c");

      if (Math.abs(s.added - eqMl) < 0.12 && s.added > 0.5) goals.fire(SIM_GOALS.titration[0]);
    },
    [def, eqMl, goals],
  );

  const loop = useCanvasLoop(draw, () => {
    curve.current = [];
    setAdded(0);
    setDripping(false);
  });

  const checkM = useCallback(() => {
    const v = parseFloat(guessM);
    const truth = trueM;
    if (!isNaN(v) && Math.abs(v - truth) / truth < 0.02) {
      goals.fire(SIM_GOALS.titration[2]);
      audio.play("success");
    } else audio.play("fail");
  }, [guessM, trueM, goals]);

  return (
    <SimShell
      sim="titration"
      title="Titration — burette, indicator and the pH curve drawn drop by drop"
      chapter="Ch.4"
      macro="The flask stays colourless for 20 drops, then one half-drop turns the whole solution faint pink — and it must stay pink for 30 s."
      symbolic={`M_analyte × V_a × n_H⁺ = M_titrant × V_eq  ⇒  ${def.analyte} molarity from the equivalence volume`}
      micro="Every H₃O⁺ is hunted down by an OH⁻ until the last one vanishes; the curve is nearly flat (buffered) then cliffs vertically within a single drop."
      goalNames={["Stop within 0.12 mL of equivalence", "Choose the right indicator", "Report the analyte molarity"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={`Equivalence volume for this run is hidden from you — find it by eye on the curve, then compute M = (${def.titrantM.toFixed(3)} M × V_eq) / (n_H⁺ × ${def.volumeMl.toFixed(1)} mL). n_H⁺ = ${prot}.`}
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {TITRATIONS.map((td, i) => (
              <Btn key={td.analyte} small tone="ghost" active={i === defIdx} onClick={() => { setDefIdx(i); curve.current = []; setAdded(0); setDripping(false); }}>
                {td.analyte} vs {td.titrant}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Btn tone="acid" onClick={() => addDrop(0.1)}>+ 0.10 mL drop</Btn>
            <Btn tone="acid" onClick={() => addDrop(0.02)}>+ 0.02 mL (fine)</Btn>
            <Btn tone="spark" active={dripping} onClick={() => setDripping((d) => !d)}>
              {dripping ? "❚❚ stop auto-drip" : "▶ auto-drip"}
            </Btn>
            <Btn tone="ghost" onClick={() => { curve.current = []; setAdded(0); }}>⟲ empty burette</Btn>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">indicator</span>
            {[
              { name: "methyl orange", lo: 3.1, hi: 4.4 },
              { name: "methyl red", lo: 4.2, hi: 6.3 },
              { name: "phenolphthalein", lo: 8.3, hi: 10.0 },
            ].map((ind, i) => (
              <Btn
                key={ind.name}
                small
                tone={indicatorPick === i ? (ind.name === def.indicator.name ? "acid" : "ember") : "ghost"}
                onClick={() => {
                  setIndicatorPick(i);
                  if (ind.name === def.indicator.name) { goals.fire(SIM_GOALS.titration[1]); audio.play("success"); }
                  else audio.play("fail");
                }}
              >
                {ind.name} ({ind.lo}–{ind.hi})
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <input
              value={guessM}
              onChange={(e) => setGuessM(e.target.value)}
              placeholder={`M of ${def.analyte}`}
              className="eq w-40 rounded border border-white/15 bg-black/40 px-2 py-1 text-[12px] text-parchment-50 outline-none focus:border-spark-400/60"
            />
            <Btn tone="acid" onClick={checkM}>check molarity</Btn>
            <span className="eq text-[11px] text-parchment-200/60">
              read V_eq off the curve, then M = M_t·V_eq / (n·V_a)
            </span>
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Volume added" value={`${added.toFixed(2)} mL`} tone="#b6f24c" />
          <Readout label="pH" value={pH.toFixed(2)} tone={pH < 4 ? "#ff6b5a" : pH > 10 ? "#4d8dff" : "#8ce8ff"} />
          <Readout label="Indicator" value={def.indicator.name} tone="#ff5fa2" />
          <Readout label="Flask colour" value={pH < def.indicator.lo ? "colourless/acid" : pH > def.indicator.hi ? "basic colour" : "transition"} tone={indColor} />
        </>
      }
    />
  );
}
