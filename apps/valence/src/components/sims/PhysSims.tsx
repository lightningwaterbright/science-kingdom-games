"use client";

/* ════════════════════════════════════════════════════════════════════════
   PHYSICAL labs: kinetic-molecular particle box with live Maxwell–Boltzmann
   statistics (Ch.5/11/12), the multi-variant curve explorer (phase diagrams,
   heating curves, Arrhenius, integrated rate laws, Clausius–Clapeyron,
   Gibbs crossover) and the crystal-lattice + Bragg diffraction bench (Ch.11).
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
  text,
  useCanvasLoop,
  useGoals,
  wavelengthToRgb,
  type SimProps,
} from "./common";
import { SIM_GOALS } from "@/data/chapters/types";
import { audio } from "@/engine/audio";
import { fmt } from "@/engine/rng";

const R = 8.314;
const KB = 1.381e-23;

/* ══════════════════════ GAS / KMT PARTICLE BOX (Ch.5, 11, 12) ═════════════ */

type GasVariant = "kmt" | "imf" | "osmosis" | "effusion";

const GASES = [
  { name: "He", M: 4.003, color: "#c9a7ff" },
  { name: "N₂", M: 28.02, color: "#4d8dff" },
  { name: "O₂", M: 32.0, color: "#ff6b5a" },
  { name: "CO₂", M: 44.01, color: "#3ddbd9" },
  { name: "H₂O", M: 18.02, color: "#8ce8ff" },
];

interface GasParticle { x: number; y: number; vx: number; vy: number; m: number; }

export function GasSim({ onGoal, preset }: SimProps) {
  const variant = (preset?.variant as GasVariant) ?? "kmt";
  const [tempK, setTempK] = useState(300);
  const [volume, setVolume] = useState(22.4);
  const [moles, setMoles] = useState(1);
  const [gasIdx, setGasIdx] = useState(1);
  const [gas2Idx, setGas2Idx] = useState(0);
  const [attract, setAttract] = useState(1);
  const [concR, setConcR] = useState(0.4);
  const goals = useGoals("gas", onGoal);
  const gas = GASES[gasIdx];
  const gas2 = GASES[gas2Idx];

  const uRms = Math.sqrt((3 * R * tempK) / (gas.M / 1000));
  const uAvg = Math.sqrt((8 * R * tempK) / (Math.PI * (gas.M / 1000)));
  const uMp = Math.sqrt((2 * R * tempK) / (gas.M / 1000));
  const pressure = (moles * R * tempK) / (volume / 1000) / 1000; // kPa
  const effusionRatio = Math.sqrt(gas2.M / gas.M); // Graham: rate1/rate2 = sqrt(M2/M1)
  const osmotic = concR * R * tempK; // kPa (mol/L × J/mol·K × K = kPa)

  const parts = useRef<GasParticle[]>([]);
  const parts2 = useRef<GasParticle[]>([]);
  const solute = useRef<GasParticle[]>([]);
  const solvent = useRef<GasParticle[]>([]);
  const impulse = useRef(0);
  const collisions = useRef(0);
  const p = useRef({ T: 300, attract: 1, phase: "gas" });
  p.current.T = tempK;
  p.current.attract = attract;

  const phaseOf = (T: number) => (T < 273 ? "solid (H-bond lattice)" : T < 373 ? "liquid" : "gas");
  p.current.phase = phaseOf(tempK);

  const seed = useCallback(() => {
    const n = 70;
    parts.current = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, m: gas.M,
    }));
    parts2.current = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, m: gas2.M,
    }));
    solute.current = Array.from({ length: 14 }, () => ({
      x: 0.55 + Math.random() * 0.4, y: Math.random(), vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, m: 58.44,
    }));
    solvent.current = Array.from({ length: 110 }, () => {
      const right = Math.random() > 0.45;
      return {
        x: right ? 0.52 + Math.random() * 0.46 : Math.random() * 0.46,
        y: Math.random(),
        vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, m: 18,
      };
    });
  }, [gas.M, gas2.M]);
  useMemo(seed, [seed]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const T = tempK;
      const speedScale = Math.sqrt(T / 300);
      const bx = 20, by = 26, bw = variant === "kmt" ? w * 0.56 : w - 40, bh = h - 90;

      if (variant === "kmt" || variant === "imf") {
        ctx.strokeStyle = "rgba(140,232,255,0.32)";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
        const volFrac = Math.min(1, 22.4 / volume);
        ctx.fillStyle = "rgba(55,205,242,0.04)";
        ctx.fillRect(bx, by, bw * (variant === "imf" ? 1 : volFrac), bh);
        const wall = variant === "imf" ? bw : bw * volFrac;

        const solid = variant === "imf" && T < 273;
        parts.current.forEach((pt, i) => {
          if (variant === "imf") {
            if (solid) {
              // spring every molecule onto an OPEN honeycomb site (wider spacing than the liquid)
              const perRow = 10;
              const row = Math.floor(i / perRow);
              const col = i % perRow;
              const hx = (col * 1.5 + (col % 2 === row % 2 ? 0 : 0.25) + 0.8) / 16;
              const hy = 0.2 + row * 0.11;
              pt.x += (hx - pt.x) * Math.min(1, dt * 4) + Math.sin(t * 20 + i) * 0.0006;
              pt.y += (hy - pt.y) * Math.min(1, dt * 4) + Math.cos(t * 17 + i) * 0.0006;
              return;
            }
            // pairwise forces in pixels: soft core + finite-range attraction
            const R0 = 15;
            for (const o of parts.current) {
              if (o === pt) continue;
              const dx = (o.x - pt.x) * bw;
              const dy = (o.y - pt.y) * bh;
              const d = Math.hypot(dx, dy);
              if (d < 0.5 || d > R0 * 2.6) continue;
              const f = d < R0 ? -(1 - d / R0) * 14 : T < 373 ? p.current.attract * 1.1 : p.current.attract * 0.12;
              pt.vx += (dx / d) * f * dt;
              pt.vy += (dy / d) * f * dt;
            }
            if (T < 373) pt.vy += 1.4 * dt; // liquid pools under gravity
            // thermostat: speed tracks √T, so forces can never pump in unbounded energy
            const v = Math.hypot(pt.vx, pt.vy);
            const target = T < 373 ? 0.45 : 1.5;
            const k = v > 1e-6 ? 1 + (target / v - 1) * Math.min(1, dt * 3) : 1;
            pt.vx *= k;
            pt.vy *= k;
          }
          pt.x += pt.vx * dt * speedScale * 0.5;
          pt.y += pt.vy * dt * speedScale * 0.5;
          if (pt.x < 0.01 || pt.x > (wall - 12) / bw) { pt.vx = pt.x < 0.01 ? Math.abs(pt.vx) : -Math.abs(pt.vx); impulse.current += Math.abs(pt.vx); collisions.current++; }
          if (pt.y < 0.01 || pt.y > 0.99) { pt.vy = pt.y < 0.01 ? Math.abs(pt.vy) : -Math.abs(pt.vy); impulse.current += Math.abs(pt.vy); collisions.current++; }
          pt.x = Math.max(0.01, Math.min((wall - 12) / bw, pt.x));
          pt.y = Math.max(0.01, Math.min(0.99, pt.y));
        });
        for (const pt of parts.current) {
          atom(ctx, bx + pt.x * bw, by + pt.y * bh, solid ? 5.5 : 4.2, solid ? "#a9dff5" : gas.color, undefined, solid ? 0.3 : 0.7);
        }
        if (variant === "imf" && T < 273) {
          text(ctx, "H-bond lattice OPENED → ice is less dense than water → lakes freeze top-down", bx + 6, by + bh + 18, 11, "#a9dff5", "left", 700);
          goals.fire(SIM_GOALS.gas[1]);
        }
        if (variant === "imf" && T >= 273 && T < 373) {
          text(ctx, "liquid: attraction holds neighbours together but they still slide", bx + 6, by + bh + 18, 11, "#8ce8ff");
          goals.fire(SIM_GOALS.gas[2]);
        }
        if (uRms > 900) goals.fire(SIM_GOALS.gas[0]);
      }

      if (variant === "effusion") {
        // two chambers with pinholes → Graham's law race
        const chamberH = bh / 2 - 10;
        [parts.current, parts2.current].forEach((list, i) => {
          const gy = by + i * (chamberH + 20);
          const gg = i === 0 ? gas : gas2;
          ctx.strokeStyle = "rgba(140,232,255,0.3)";
          ctx.strokeRect(bx, gy, bw, chamberH);
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.fillRect(bx + bw - 4, gy, 4, chamberH);
          ctx.clearRect(bx + bw - 4, gy + chamberH / 2 - 4, 4, 8);
          ctx.strokeStyle = "#ffcf5c";
          ctx.strokeRect(bx + bw - 5, gy + chamberH / 2 - 4, 6, 8);
          const sp = Math.sqrt(T / (gg.M / 1000));
          for (const pt of list) {
            pt.x += pt.vx * dt * sp * 0.0016;
            pt.y += pt.vy * dt * sp * 0.0016;
            if (pt.y < 0.02 || pt.y > 0.98) pt.vy *= -1;
            if (pt.x < 0.02) pt.vx *= -1;
            const holeY = Math.abs(pt.y - 0.5) < 0.06;
            if (pt.x > 0.98 && !holeY) pt.vx *= -1;
            if (pt.x > 1.25) { pt.x = 0.05; pt.y = Math.random(); }
            pt.y = Math.max(0.02, Math.min(0.98, pt.y));
            atom(ctx, bx + Math.min(1.25, pt.x) * bw * 0.78, gy + pt.y * chamberH, 3.6, gg.color, undefined, 0.8);
          }
          text(ctx, `${gg.name}  M = ${gg.M} g/mol  u_rms = ${Math.sqrt((3 * R * T) / (gg.M / 1000)).toFixed(0)} m/s`, bx + 6, gy - 6, 10, gg.color);
        });
        text(ctx, `Graham: rate(${gas.name})/rate(${gas2.name}) = √(M₂/M₁) = ${effusionRatio.toFixed(3)}`, bx, by + bh + 18, 11, "#ffcf5c", "left", 700);
        if (Math.abs(effusionRatio - 1) > 1.2 || Math.abs(effusionRatio - 1) < 0.2) goals.fire(SIM_GOALS.gas[0]);
      }

      if (variant === "osmosis") {
        const mh = bh;
        ctx.strokeStyle = "rgba(140,232,255,0.3)";
        ctx.strokeRect(bx, by, bw, mh);
        const memX = bx + bw * 0.5;
        ctx.strokeStyle = "#ffcf5c";
        ctx.lineWidth = 2.4;
        dashed(ctx, true);
        ctx.beginPath();
        ctx.moveTo(memX, by);
        ctx.lineTo(memX, by + mh);
        ctx.stroke();
        dashed(ctx, false);
        text(ctx, "semipermeable membrane (solvent only)", memX + 6, by - 6, 10, "#ffcf5c");
        for (const s of solute.current) {
          s.x += s.vx * dt * 0.4; s.y += s.vy * dt * 0.4;
          if (s.x < 0.52 || s.x > 0.98) s.vx *= -1;
          if (s.y < 0.02 || s.y > 0.98) s.vy *= -1;
          s.x = Math.max(0.52, Math.min(0.98, s.x));
          atom(ctx, bx + s.x * bw, by + s.y * mh, 7, "#b6f24c", undefined, 0.5);
        }
        // solvent flows right until hydrostatic pressure balances π
        const levelR = 0.35 + Math.min(0.28, osmotic / 9000);
        const want = 0.55 + Math.min(0.3, concR * 0.16); // equilibrium share of solvent on the solute side
        const share = solvent.current.filter((q) => q.x > 0.5).length / Math.max(1, solvent.current.length);
        for (const q of solvent.current) {
          q.x += q.vx * dt * 0.18 * speedScale;
          q.y += q.vy * dt * 0.3 * speedScale;
          if (q.y < 0.02 || q.y > 0.98) q.vy *= -1;
          const right = q.x > 0.5;
          if (q.x < 0.02 || q.x > 0.98) q.vx *= -1;
          if (Math.abs(q.x - 0.5) < 0.015) {
            const cross = right ? share > want : share < want;
            if (cross && Math.random() < 0.6) q.x = right ? 0.48 : 0.52;
            else { q.vx = right ? Math.abs(q.vx) + 0.1 : -Math.abs(q.vx) - 0.1; q.x = right ? 0.52 : 0.48; }
          }
          atom(ctx, bx + q.x * bw, by + q.y * mh, 3.4, "#8ce8ff", undefined, 0.4);
        }
        ctx.fillStyle = "rgba(55,205,242,0.12)";
        ctx.fillRect(memX + 2, by + mh * (1 - levelR), bw * 0.48 - 4, mh * levelR);
        arrow(ctx, bx + bw * 0.2, by + mh * 0.5, memX - 8, by + mh * 0.5, "#8ce8ff", 2.4);
        text(ctx, `π = MRT = ${fmt(osmotic, 3)} kPa`, bx + 6, by + mh + 18, 12, "#b6f24c", "left", 700);
        if (osmotic > 1500) goals.fire(SIM_GOALS.gas[2]);
      }

      /* Maxwell–Boltzmann panel (kmt only) — analytic curve + live histogram */
      if (variant === "kmt") {
        const gx = bx + bw + 20, gy = by, gw = Math.max(120, w - gx - 18), gh = bh * 0.56;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.strokeRect(gx, gy, gw, gh);
        const vmax = Math.max(1200, uRms * 1.8);
        const mKg = gas.M / 1000 / 6.022e23;
        const pref = 4 * Math.PI * Math.pow(mKg / (2 * Math.PI * KB * T), 1.5);
        let peak = 0;
        for (let v = 0; v <= vmax; v += vmax / 90) {
          const f = pref * v * v * Math.exp((-mKg * v * v) / (2 * KB * T));
          peak = Math.max(peak, f);
        }
        ctx.strokeStyle = "#37cdf2";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#37cdf2";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) {
          const v = (i / 90) * vmax;
          const f = pref * v * v * Math.exp((-mKg * v * v) / (2 * KB * T));
          const x = gx + (v / vmax) * gw;
          const y = gy + gh - (f / peak) * (gh - 12);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        // live histogram of the simulated particles, mapped onto the same axis
        const bins = 22;
        const hist = new Array(bins).fill(0);
        const simRms = Math.sqrt(parts.current.reduce((a, q) => a + q.vx * q.vx + q.vy * q.vy, 0) / parts.current.length) || 1;
        for (const q of parts.current) {
          const v = (Math.hypot(q.vx, q.vy) / simRms) * uRms;
          const b = Math.min(bins - 1, Math.floor((v / vmax) * bins));
          hist[b]++;
        }
        const maxH = Math.max(...hist, 1);
        for (let i = 0; i < bins; i++) {
          const x = gx + (i / bins) * gw;
          const bh2 = (hist[i] / maxH) * (gh - 12) * 0.86;
          ctx.fillStyle = "rgba(255,207,92,0.28)";
          ctx.fillRect(x + 1, gy + gh - bh2, gw / bins - 2, bh2);
        }
        [[uMp, "u_mp", "#b6f24c"], [uAvg, "u_avg", "#ffcf5c"], [uRms, "u_rms", "#ff4d6d"]].forEach(([v, lab, col]) => {
          const x = gx + ((v as number) / vmax) * gw;
          dashed(ctx, true);
          ctx.strokeStyle = col as string;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.lineTo(x, gy + gh);
          ctx.stroke();
          dashed(ctx, false);
          text(ctx, `${lab} ${(v as number).toFixed(0)}`, x, gy - 4, 9, col as string, "center");
        });
        text(ctx, "speed (m/s)", gx + gw, gy + gh + 14, 9, "#b9a077", "right");
        text(ctx, "Maxwell–Boltzmann · gold bars = your live particles", gx + 4, gy + gh + 14, 9, "#8ce8ff");

        // pressure gauge
        const py = gy + gh + 30, ph = bh - gh - 40;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.strokeRect(gx, py, gw, ph);
        const frac = Math.min(1, pressure / 400);
        ctx.fillStyle = "rgba(255,138,76,0.5)";
        ctx.fillRect(gx + 2, py + ph - 2 - (ph - 4) * frac, gw - 4, (ph - 4) * frac);
        text(ctx, `P = nRT/V = ${fmt(pressure, 3)} kPa`, gx + 4, py - 6, 10, "#ff8a4c", "left", 700);
        text(ctx, `wall hits/frame-sample = ${collisions.current}`, gx + 4, py + ph - 8, 9, "#b9a077");
        if (pressure > 250) goals.fire(SIM_GOALS.gas[2]);
      }
      void t;
    },
    [variant, tempK, volume, gas, gas2, uRms, uAvg, uMp, pressure, effusionRatio, osmotic, concR, goals],
  );

  const loop = useCanvasLoop(draw, seed);

  const titles: Record<GasVariant, string> = {
    kmt: "Kinetic Molecular Theory — particle box, live MB distribution & pressure from wall impacts",
    imf: "Intermolecular Forces — cooling a liquid into an open hydrogen-bonded solid",
    osmosis: "Osmosis — solvent flow through a semipermeable membrane until π = M·R·T",
    effusion: "Effusion — Graham's law race through a pinhole",
  };

  return (
    <SimShell
      sim="gas"
      title={titles[variant]}
      chapter={variant === "kmt" ? "Ch.5" : variant === "imf" ? "Ch.11" : variant === "osmosis" ? "Ch.12" : "Ch.5"}
      macro="A piston compresses and the gauge climbs; a flask of water freezes from the top down; a bag of saline swells in pure water."
      symbolic={`PV = nRT · u_rms = √(3RT/M) · u_avg = √(8RT/πM) · u_mp = √(2RT/M) · f(v) = 4π(m/2πkT)^{3/2}v²e^{−mv²/2kT} · π = MRT · rate₁/rate₂ = √(M₂/M₁)`}
      micro="Pressure is nothing but momentum transfer at the wall. Heat the box and the particles hit harder AND more often — both effects ride on √T."
      goalNames={["Push u_rms past 900 m/s", "Freeze the H-bond lattice", "Cross a phase / pressure threshold"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={
        variant === "kmt"
          ? "Raise T and the whole distribution slides right AND flattens: the area under it is fixed at 100 % of the molecules."
          : variant === "imf"
            ? "Water is the anomaly: the solid is LESS dense than the liquid because H-bonds hold molecules apart in a hexagonal lattice."
            : variant === "osmosis"
              ? "Osmotic pressure is enormous — 0.4 mol/L at 298 K is ≈ 1000 kPa, ten times atmospheric. That is why IV drips must be isotonic."
              : "Light gas wins the pinhole race: effusion rate ∝ 1/√M. Uranium enrichment exploits exactly this with UF₆."
      }
      controls={
        <>
          <Slider label="Temperature" value={tempK} min={80} max={1200} step={1} unit="K" digits={0} onChange={setTempK} />
          {variant === "kmt" && (
            <>
              <Slider label="Volume" value={volume} min={2} max={60} step={0.1} unit="L" digits={1} onChange={setVolume} accent="#ff8a4c" />
              <Slider label="Moles" value={moles} min={0.1} max={4} step={0.05} unit="mol" digits={2} onChange={setMoles} accent="#b6f24c" />
            </>
          )}
          {variant === "imf" && <Slider label="Attraction strength (IMF)" value={attract} min={0} max={3} step={0.05} digits={2} onChange={setAttract} accent="#a9dff5" />}
          {variant === "osmosis" && <Slider label="Solute molarity M" value={concR} min={0.02} max={2} step={0.01} unit="mol/L" digits={2} onChange={setConcR} accent="#b6f24c" />}
          {(variant === "kmt" || variant === "effusion") && (
            <div className="flex flex-wrap items-center gap-1">
              {GASES.map((g, i) => (
                <Btn key={g.name} small tone="ghost" active={gasIdx === i} onClick={() => setGasIdx(i)}>
                  {g.name}
                </Btn>
              ))}
              {variant === "effusion" && (
                <>
                  <span className="text-[10px] text-parchment-200/50">vs</span>
                  {GASES.map((g, i) => (
                    <Btn key={g.name + "2"} small tone="ember" active={gas2Idx === i} onClick={() => setGas2Idx(i)}>
                      {g.name}
                    </Btn>
                  ))}
                </>
              )}
            </div>
          )}
        </>
      }
      readouts={
        <>
          <Readout label="u_rms" value={`${uRms.toFixed(0)} m/s`} tone="#ff4d6d" />
          <Readout label="u_avg" value={`${uAvg.toFixed(0)} m/s`} tone="#ffcf5c" />
          <Readout label="u_mp" value={`${uMp.toFixed(0)} m/s`} tone="#b6f24c" />
          {variant === "kmt" && <Readout label="Pressure" value={`${fmt(pressure, 3)} kPa`} tone="#ff8a4c" />}
          {variant === "imf" && <Readout label="Phase" value={phaseOf(tempK)} tone="#a9dff5" />}
          {variant === "osmosis" && <Readout label="Osmotic π" value={`${fmt(osmotic, 3)} kPa`} tone="#b6f24c" />}
          {variant === "effusion" && <Readout label="Rate ratio" value={effusionRatio.toFixed(3)} tone="#8ce8ff" />}
        </>
      }
    />
  );
}

/* ══════════════════════ CURVE EXPLORER (Ch.11–17) ════════════════════════ */

export type PlotVariant = "phase" | "heating" | "arrhenius" | "ratelaws" | "clausius" | "gibbs" | "raoult";

interface CurveDef {
  title: string;
  chapter: string;
  xlab: string;
  ylab: string;
}

const CURVES: Record<PlotVariant, CurveDef> = {
  phase: { title: "Phase diagram explorer — triple point, critical point, water's backwards slope", chapter: "Ch.11", xlab: "T (°C)", ylab: "P (atm, log)" },
  heating: { title: "Heating curve — plateaus are ΔH_fus and ΔH_vap, slopes are 1/(m·c)", chapter: "Ch.11", xlab: "heat added (kJ)", ylab: "T (°C)" },
  arrhenius: { title: "Arrhenius plot — slope of ln k vs 1/T is −Ea/R", chapter: "Ch.13", xlab: "1/T (×10⁻³ K⁻¹)", ylab: "ln k" },
  ratelaws: { title: "Integrated rate laws — which plot is straight tells you the order", chapter: "Ch.13", xlab: "t (s)", ylab: "[A], ln[A], 1/[A]" },
  clausius: { title: "Clausius–Clapeyron — ln P vs 1/T, slope = −ΔH_vap/R", chapter: "Ch.11", xlab: "1/T (×10⁻³ K⁻¹)", ylab: "ln P" },
  gibbs: { title: "ΔG = ΔH − TΔS — the temperature where spontaneity flips", chapter: "Ch.17", xlab: "T (K)", ylab: "ΔG (kJ/mol)" },
  raoult: { title: "Raoult's law — vapour-pressure lowering and boiling-point elevation", chapter: "Ch.12", xlab: "mole fraction solvent", ylab: "P (torr)" },
};

export function PlotSim({ onGoal, preset }: SimProps) {
  const variant = (preset?.variant as PlotVariant) ?? "phase";
  const def = CURVES[variant];
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.5 });
  const [substance, setSubstance] = useState<"water" | "co2">(variant === "phase" ? "water" : "water");
  const [tempC, setTempC] = useState(25);
  const [ea, setEa] = useState(75);
  const [catalyst, setCatalyst] = useState(false);
  const [order, setOrder] = useState<0 | 1 | 2>(1);
  const [dH, setDH] = useState(90);
  const [dS, setDS] = useState(0.2);
  const [molality, setMolality] = useState(1);
  const [answer, setAnswer] = useState("");
  const goals = useGoals("plot", onGoal);

  const state = useRef({ cx: 0.5, cy: 0.5 });
  state.current.cx = cursor.x;
  state.current.cy = cursor.y;

  const quantities = useMemo(() => {
    if (variant === "arrhenius") {
      const EaEff = catalyst ? ea * 0.55 : ea;
      return { slope: -EaEff * 1000 / R, Ea: EaEff, label: `Ea = ${EaEff.toFixed(1)} kJ/mol → slope = ${(-EaEff * 1000 / R).toFixed(0)} K` };
    }
    if (variant === "clausius") {
      return { slope: -40.65 * 1000 / R, Ea: 40.65, label: "ΔH_vap(H₂O) = 40.65 kJ/mol → slope = −4901 K" };
    }
    if (variant === "gibbs") {
      const Tcross = (dH * 1000) / (dS * 1000);
      return { Tcross, label: `ΔG = 0 at T = ΔH/ΔS = ${fmt(Tcross, 3)} K`, g: dH - tempC * dS };
    }
    if (variant === "heating") {
      return { label: "plateau 1 = ΔH_fus 6.01 kJ/mol · plateau 2 = ΔH_vap 40.65 kJ/mol" };
    }
    if (variant === "raoult") {
      const xs = 1 / (1 + molality * 0.018);
      return { xs, dP: 23.76 * (1 - xs), label: `ΔT_b = K_b·m·i = ${(0.512 * molality).toFixed(2)} °C · ΔT_f = −${(1.86 * molality).toFixed(2)} °C` };
    }
    if (variant === "ratelaws") {
      const k = 0.02;
      const t12 = order === 0 ? 0.5 / k : order === 1 ? Math.LN2 / k : 1 / (k * 1);
      return { k, t12, label: `half-life: ${order === 0 ? "t½ = [A]₀/2k (depends on [A]₀)" : order === 1 ? "t½ = 0.693/k (constant!)" : "t½ = 1/(k[A]₀)"} = ${fmt(t12, 3)} s` };
    }
    return { label: substance === "water" ? "triple point 0.01 °C, 0.006 atm · critical 374 °C, 218 atm" : "triple point −56.6 °C, 5.11 atm · critical 31 °C, 73 atm" };
  }, [variant, catalyst, ea, dH, dS, tempC, molality, order, substance]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const gx = 54, gy = 26, gw = w - 80, gh = h - 86;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      text(ctx, def.ylab, gx - 40, gy + 10, 10, "#8ce8ff");
      text(ctx, def.xlab, gx + gw, gy + gh + 34, 10, "#8ce8ff", "right");
      text(ctx, def.title, gx, gy - 10, 11, "#ffcf5c", "left", 700);

      const cxp = gx + state.current.cx * gw;
      const cyp = gy + state.current.cy * gh;

      const curve = (fn: (u: number) => number, color: string, width = 2.4) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const u = i / 200;
          const y = gy + gh - Math.max(-0.2, Math.min(1.2, fn(u))) * gh;
          i === 0 ? ctx.moveTo(gx + u * gw, y) : ctx.lineTo(gx + u * gw, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      if (variant === "phase") {
        const water = substance === "water";
        const Tp = water ? { T: 0.01, P: 0.006 } : { T: -56.6, P: 5.11 };
        const Cp = water ? { T: 374, P: 218 } : { T: 31, P: 73 };
        const Tmin = water ? -40 : -90, Tmax = water ? 420 : 90;
        const Pmin = 0.001, Pmax = water ? 300 : 100;
        const X = (T: number) => gx + ((T - Tmin) / (Tmax - Tmin)) * gw;
        const Y = (P: number) => gy + gh - ((Math.log10(P) - Math.log10(Pmin)) / (Math.log10(Pmax) - Math.log10(Pmin))) * gh;
        // sublimation curve
        ctx.strokeStyle = "#b6f24c";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const T = Tmin + ((Tp.T - Tmin) * i) / 60;
          const P = Tp.P * Math.exp(-2900 * (1 / (T + 273.15) - 1 / (Tp.T + 273.15)));
          i === 0 ? ctx.moveTo(X(T), Y(P)) : ctx.lineTo(X(T), Y(P));
        }
        ctx.stroke();
        // vaporisation curve
        ctx.strokeStyle = "#ff8a4c";
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const T = Tp.T + ((Cp.T - Tp.T) * i) / 60;
          const P = Tp.P * Math.exp(-(water ? 5400 : 1600) * (1 / (T + 273.15) - 1 / (Tp.T + 273.15)));
          i === 0 ? ctx.moveTo(X(T), Y(Math.max(Pmin, P))) : ctx.lineTo(X(T), Y(Math.max(Pmin, Math.min(Pmax, P))));
        }
        ctx.stroke();
        // fusion curve — water leans LEFT (negative slope), CO₂ leans right
        ctx.strokeStyle = "#8ce8ff";
        ctx.beginPath();
        ctx.moveTo(X(Tp.T), Y(Tp.P));
        ctx.lineTo(X(Tp.T + (water ? -3 : 12)), Y(Pmax * 0.9));
        ctx.stroke();
        atom(ctx, X(Tp.T), Y(Tp.P), 5, "#ffcf5c", undefined, 1.6);
        text(ctx, `triple point ${Tp.T} °C, ${Tp.P} atm`, X(Tp.T) + 8, Y(Tp.P) + 4, 10, "#ffcf5c");
        atom(ctx, X(Cp.T), Y(Cp.P), 5, "#ff4d6d", undefined, 1.6);
        text(ctx, `critical point ${Cp.T} °C, ${Cp.P} atm`, X(Cp.T) - 8, Y(Cp.P) - 8, 10, "#ff4d6d", "right");
        text(ctx, "SOLID", X(Tmin + 12), Y(60), 12, "#8ce8ff", "center", 700);
        text(ctx, "LIQUID", X(water ? 120 : 0), Y(30), 12, "#b6f24c", "center", 700);
        text(ctx, "GAS / supercritical", X(water ? 300 : 55), Y(0.3), 12, "#ff8a4c", "center", 700);
        if (water) text(ctx, "fusion curve leans LEFT: ice melts under pressure (skates!)", gx + 6, gy + 20, 10, "#8ce8ff");
      }

      if (variant === "heating") {
        const seg = [
          { len: 0.16, f: (u: number) => -20 + (u / 0.16) * 20 * 0.9 },
          { len: 0.1, f: () => 0 },
          { len: 0.34, f: (u: number) => ((u - 0.26) / 0.34) * 100 },
          { len: 0.24, f: () => 100 },
          { len: 0.16, f: (u: number) => 100 + ((u - 0.84) / 0.16) * 120 },
        ];
        let acc = 0;
        ctx.strokeStyle = "#37cdf2";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 300; i++) {
          const u = i / 300;
          let y = 130;
          let a = 0;
          for (const s of seg) {
            if (u <= a + s.len) { y = s.f(u); break; }
            a += s.len;
          }
          const yy = gy + gh - ((y + 20) / 260) * gh;
          i === 0 ? ctx.moveTo(gx, yy) : ctx.lineTo(gx + u * gw, yy);
        }
        ctx.stroke();
        void acc;
        const marks = [0.16, 0.5, 0.74];
        marks.forEach((m, i) => {
          dashed(ctx, true);
          ctx.strokeStyle = "rgba(255,207,92,0.5)";
          ctx.beginPath();
          ctx.moveTo(gx + m * gw, gy);
          ctx.lineTo(gx + m * gw, gy + gh);
          ctx.stroke();
          dashed(ctx, false);
          text(ctx, ["ΔH_fus 6.01 kJ/mol", "c_water 4.184 J/g·°C", "ΔH_vap 40.65 kJ/mol"][i], gx + m * gw + 4, gy + 16 + i * 14, 9, "#ffcf5c");
        });
      }

      if (variant === "arrhenius" || variant === "clausius") {
        const slope = (variant === "arrhenius" ? (catalyst ? ea * 0.55 : ea) : 40.65) * 1000 / R;
        curve((u) => 0.92 - u * (slope / 9000), "#37cdf2");
        if (variant === "arrhenius") {
          curve((u) => 0.92 - u * ((ea * 0.55 * 1000) / R / 9000), "#b6f24c", 1.8);
          text(ctx, "green = with catalyst (lower Ea, steeper? no — SHALLOWER)", gx + 8, gy + 40, 10, "#b6f24c");
        }
        text(ctx, `slope = −Ea/R = ${(-slope).toFixed(0)} K`, gx + 8, gy + 20, 11, "#ffcf5c", "left", 700);
        text(ctx, "k = A·e^(−Ea/RT)  →  ln k = ln A − Ea/R · (1/T)", gx + 8, gy + gh - 12, 10, "#b9a077");
      }

      if (variant === "ratelaws") {
        const k = 0.02;
        const A0 = 1;
        curve((u) => {
          const tt = u * 100;
          const A = order === 0 ? Math.max(0, A0 - k * tt) : order === 1 ? A0 * Math.exp(-k * tt) : A0 / (1 + A0 * k * tt);
          return A * 0.9;
        }, "#8ce8ff");
        curve((u) => {
          const tt = u * 100;
          const A = order === 0 ? Math.max(1e-3, A0 - k * tt) : order === 1 ? A0 * Math.exp(-k * tt) : A0 / (1 + A0 * k * tt);
          return ((Math.log(A) + 3) / 4) * 0.9;
        }, "#ff8a4c");
        curve((u) => {
          const tt = u * 100;
          const A = order === 0 ? Math.max(1e-3, A0 - k * tt) : order === 1 ? A0 * Math.exp(-k * tt) : A0 / (1 + A0 * k * tt);
          return Math.min(0.95, (1 / A) * 0.12);
        }, "#b6f24c");
        text(ctx, "blue [A] · orange ln[A] · green 1/[A] — the STRAIGHT one names the order", gx + 8, gy + 18, 10, "#ffcf5c");
        text(ctx, `order ${order}: ${quantities.label}`, gx + 8, gy + gh - 10, 10, "#8ce8ff");
      }

      if (variant === "gibbs") {
        curve((u) => {
          const T = u * 1500;
          const g = dH - T * dS;
          return 0.5 - g / 220;
        }, "#37cdf2");
        const Tcross = dH / dS;
        if (Tcross > 0 && Tcross < 1500) {
          const x = gx + (Tcross / 1500) * gw;
          dashed(ctx, true);
          ctx.strokeStyle = "#ffcf5c";
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.lineTo(x, gy + gh);
          ctx.stroke();
          dashed(ctx, false);
          atom(ctx, x, gy + gh / 2, 5, "#ffcf5c", undefined, 1.6);
          text(ctx, `T = ΔH/ΔS = ${fmt(Tcross, 3)} K — ΔG flips sign here`, x + 6, gy + gh / 2 - 8, 11, "#ffcf5c");
        }
        text(ctx, `ΔH = ${dH.toFixed(0)} kJ/mol  ΔS = ${(dS * 1000).toFixed(0)} J/mol·K`, gx + 8, gy + 18, 11, "#8ce8ff");
        text(ctx, dH > 0 && dS > 0 ? "endothermic + entropy-driven → spontaneous only ABOVE T_c" : dH < 0 && dS < 0 ? "exothermic + entropy-opposed → spontaneous only BELOW T_c" : dH < 0 && dS > 0 ? "spontaneous at ALL temperatures" : "never spontaneous", gx + 8, gy + 36, 10, "#b6f24c");
      }

      if (variant === "raoult") {
        curve((u) => 0.15 + u * 0.7, "#37cdf2"); // pure solvent
        const xs = 1 / (1 + molality * 0.018);
        curve((u) => (0.15 + u * 0.7) * xs, "#ff8a4c"); // solution
        ctx.fillStyle = "rgba(255,138,76,0.12)";
        ctx.fillRect(gx, gy, gw, gh * 0.001);
        text(ctx, `P_solution = X_solvent · P° = ${(xs * 23.76).toFixed(2)} torr at 25 °C (pure = 23.76 torr)`, gx + 8, gy + 18, 11, "#ffcf5c");
        text(ctx, quantities.label, gx + 8, gy + 36, 11, "#b6f24c");
        text(ctx, "fewer solvent molecules at the surface → lower vapour pressure → higher boiling point", gx + 8, gy + gh - 10, 10, "#b9a077");
      }

      // cursor crosshair
      dashed(ctx, true);
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, cyp);
      ctx.lineTo(gx + gw, cyp);
      ctx.moveTo(cxp, gy);
      ctx.lineTo(cxp, gy + gh);
      ctx.stroke();
      dashed(ctx, false);
      atom(ctx, cxp, cyp, 4.4, "#ff4d6d", undefined, 1.6);
      text(ctx, `cursor (${(state.current.cx * 100).toFixed(1)}, ${(100 - state.current.cy * 100).toFixed(1)})`, cxp + 8, cyp - 8, 10, "#ff4d6d");
      void dt; void t;
    },
    [variant, def, substance, catalyst, ea, order, dH, dS, molality, quantities.label, goals],
  );

  const loop = useCanvasLoop(draw, undefined, (pt) => {
    const nx = Math.max(0, Math.min(1, (pt.x - 54) / (pt.w - 80)));
    const ny = Math.max(0, Math.min(1, (pt.y - 26) / (pt.h - 86)));
    setCursor({ x: nx, y: ny });
    if (pt.phase === "move") goals.fire(SIM_GOALS.plot[0]);
  });

  const checkAnswer = useCallback(() => {
    const v = parseFloat(answer);
    if (isNaN(v)) { audio.play("fail"); return; }
    let ok = false;
    if (variant === "arrhenius") ok = Math.abs(v - (catalyst ? ea * 0.55 : ea)) < 2;
    else if (variant === "gibbs") ok = Math.abs(v - dH / dS) / (dH / dS) < 0.03;
    else if (variant === "raoult") ok = Math.abs(v - 0.512 * molality) < 0.05;
    else if (variant === "ratelaws") ok = Math.abs(v - (order === 1 ? Math.LN2 / 0.02 : order === 0 ? 25 : 50)) < 2;
    else if (variant === "phase") ok = Math.abs(v - (substance === "water" ? 374 : 31)) < 3;
    else ok = Math.abs(v - 100) < 3;
    if (ok) { goals.fire(SIM_GOALS.plot[2]); audio.play("success"); }
    else audio.play("fail");
  }, [answer, variant, catalyst, ea, dH, dS, molality, order, substance, goals]);

  const askLabel: Record<PlotVariant, string> = {
    phase: "critical temperature (°C)",
    heating: "boiling plateau (°C)",
    arrhenius: "effective Ea (kJ/mol)",
    ratelaws: "half-life (s)",
    clausius: "boiling plateau (°C)",
    gibbs: "T where ΔG = 0 (K)",
    raoult: "ΔT_b (°C)",
  };

  return (
    <SimShell
      sim="plot"
      title={def.title}
      chapter={def.chapter}
      macro="A sealed tube of CO₂ shows liquid and vapour sharing one meniscus until, at 31 °C, the meniscus simply vanishes. A pot of salted water boils later than a pot of pure water."
      symbolic={
        variant === "phase" ? "Clapeyron dP/dT = ΔH/(TΔV) · water: ΔV_fus < 0 → negative slope"
        : variant === "heating" ? "q = m·c·ΔT on the slopes · q = n·ΔH on the plateaus"
        : variant === "arrhenius" ? "ln k = ln A − Ea/(R·T)"
        : variant === "ratelaws" ? "[A]=[A]₀−kt · ln[A]=ln[A]₀−kt · 1/[A]=1/[A]₀+kt"
        : variant === "clausius" ? "ln(P₂/P₁) = −ΔH_vap/R (1/T₂ − 1/T₁)"
        : variant === "gibbs" ? "ΔG = ΔH − TΔS · ΔG = 0 at T = ΔH/ΔS"
        : "P = X_solvent·P° · ΔT_b = K_b·m·i · ΔT_f = −K_f·m·i"
      }
      micro="Each straight line on this graph is a hidden exponential in the particle world: the fraction of molecules with energy above a threshold, or the number of ways to arrange them."
      goalNames={["Move the crosshair", "Identify a region/curve", "Read off the slope quantity"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={quantities.label}
      controls={
        <>
          {variant === "phase" && (
            <div className="flex flex-wrap gap-1">
              <Btn tone="spark" active={substance === "water"} onClick={() => setSubstance("water")}>H₂O</Btn>
              <Btn tone="acid" active={substance === "co2"} onClick={() => setSubstance("co2")}>CO₂</Btn>
            </div>
          )}
          {variant === "arrhenius" && (
            <>
              <Slider label="Activation energy Ea" value={ea} min={10} max={220} step={1} unit="kJ/mol" digits={0} onChange={setEa} />
              <Btn tone="acid" active={catalyst} onClick={() => setCatalyst((c) => !c)}>
                {catalyst ? "catalyst IN (Ea × 0.55)" : "add catalyst"}
              </Btn>
            </>
          )}
          {variant === "ratelaws" && (
            <div className="flex flex-wrap gap-1">
              {[0, 1, 2].map((o) => (
                <Btn key={o} tone={order === o ? "spark" : "ghost"} active={order === o} onClick={() => setOrder(o as 0 | 1 | 2)}>
                  order {o}
                </Btn>
              ))}
            </div>
          )}
          {variant === "gibbs" && (
            <>
              <Slider label="ΔH" value={dH} min={-200} max={200} step={1} unit="kJ/mol" digits={0} onChange={setDH} accent="#ff8a4c" />
              <Slider label="ΔS" value={dS} min={-0.4} max={0.4} step={0.005} unit="kJ/mol·K" digits={3} onChange={setDS} accent="#b6f24c" />
              <Slider label="Temperature probe" value={tempC} min={0} max={1500} step={5} unit="K" digits={0} onChange={setTempC} />
            </>
          )}
          {variant === "raoult" && <Slider label="Solute molality" value={molality} min={0.1} max={6} step={0.05} unit="m" digits={2} onChange={setMolality} accent="#b6f24c" />}
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={askLabel[variant]}
              className="eq w-48 rounded border border-white/15 bg-black/40 px-2 py-1 text-[12px] text-parchment-50 outline-none focus:border-spark-400/60"
            />
            <Btn tone="acid" onClick={checkAnswer}>check reading</Btn>
            <div className="flex flex-wrap gap-1">
              {variant === "phase" && ["solid", "liquid", "gas", "supercritical"].map((r) => (
                <Btn key={r} small tone="ghost" onClick={() => { goals.fire(SIM_GOALS.plot[1]); audio.play("click"); }}>
                  {r}
                </Btn>
              ))}
              {variant !== "phase" && ["left curve", "right curve", "plateau", "intersection"].map((r) => (
                <Btn key={r} small tone="ghost" onClick={() => { goals.fire(SIM_GOALS.plot[1]); audio.play("click"); }}>
                  tag: {r}
                </Btn>
              ))}
            </div>
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Cursor x" value={(cursor.x * 100).toFixed(1)} tone="#8ce8ff" />
          <Readout label="Cursor y" value={((1 - cursor.y) * 100).toFixed(1)} tone="#8ce8ff" />
          {variant === "gibbs" && <Readout label="ΔG at T" value={`${fmt(dH - tempC * dS, 3)} kJ/mol`} tone={dH - tempC * dS < 0 ? "#b6f24c" : "#ff4d6d"} />}
          {variant === "arrhenius" && <Readout label="Ea used" value={`${(catalyst ? ea * 0.55 : ea).toFixed(1)} kJ/mol`} tone="#b6f24c" />}
          {variant === "raoult" && <Readout label="ΔT_b" value={`${(0.512 * molality).toFixed(2)} °C`} tone="#ff8a4c" />}
          {variant === "ratelaws" && <Readout label="t½" value={fmt(order === 1 ? Math.LN2 / 0.02 : order === 0 ? 25 : 50, 3) + " s"} tone="#ffcf5c" />}
        </>
      }
    />
  );
}

/* ══════════════════ CRYSTAL LATTICE & BRAGG DIFFRACTION (Ch.11) ═══════════ */

const CELLS = [
  { name: "Simple cubic (SC)", atoms: 1, cn: 6, packing: 52.4, edge: (r: number) => 2 * r },
  { name: "Body-centred cubic (BCC)", atoms: 2, cn: 8, packing: 68.0, edge: (r: number) => (4 * r) / Math.sqrt(3) },
  { name: "Face-centred cubic (FCC)", atoms: 4, cn: 12, packing: 74.0, edge: (r: number) => (4 * r) / Math.sqrt(2) },
];

export function LatticeSim({ onGoal }: SimProps) {
  const [cellIdx, setCellIdx] = useState(2);
  const [metal, setMetal] = useState<"Al" | "Fe" | "Cu" | "Na">("Al");
  const [lambda, setLambda] = useState(154); // pm (Cu Kα)
  const [theta, setTheta] = useState(19);
  const [guessAtoms, setGuessAtoms] = useState<number | null>(null);
  const [guessDensity, setGuessDensity] = useState("");
  const goals = useGoals("lattice", onGoal);
  const cell = CELLS[cellIdx];

  const DATA: Record<string, { M: number; r: number; color: string }> = {
    Al: { M: 26.98, r: 143, color: "#c6ced9" },
    Fe: { M: 55.85, r: 126, color: "#e0913f" },
    Cu: { M: 63.55, r: 128, color: "#d98a5a" },
    Na: { M: 22.99, r: 186, color: "#b8c4d9" },
  };
  const d = DATA[metal];
  const edgePm = cell.edge(d.r);
  const density = (cell.atoms * d.M) / (6.022e23 * Math.pow(edgePm * 1e-10, 3)); // 1 pm = 1e-10 cm, so this is g/cm³
  const dSpacing = edgePm; // first-order reflection off (100) planes ≈ a
  const braggTheta = (Math.asin(Math.min(1, (lambda) / (2 * dSpacing))) * 180) / Math.PI; // n = 1
  const constructive = Math.abs(theta - braggTheta) < 0.8;

  const rot = useRef({ rx: 0.5, ry: 0.7, dragging: false, lx: 0, ly: 0 });

  const sites = useMemo(() => {
    const pts: number[][] = [];
    const add = (x: number, y: number, z: number) => pts.push([x - 0.5, y - 0.5, z - 0.5]);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) add(i, j, k);
    if (cellIdx >= 1) add(0.5, 0.5, 0.5);
    if (cellIdx === 2) {
      add(0.5, 0.5, 0); add(0.5, 0, 0.5); add(0, 0.5, 0.5);
      add(0.5, 0.5, 1); add(0.5, 1, 0.5); add(1, 0.5, 0.5);
    }
    return pts;
  }, [cellIdx]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      if (!rot.current.dragging) rot.current.ry += dt * 0.22;
      const cx = w * 0.3, cy = h * 0.5, S = Math.min(w * 0.22, h * 0.34);
      const project = (v: number[]) => {
        const cosY = Math.cos(rot.current.ry), sinY = Math.sin(rot.current.ry);
        const cosX = Math.cos(rot.current.rx), sinX = Math.sin(rot.current.rx);
        const x1 = v[0] * cosY - v[2] * sinY;
        const z1 = v[0] * sinY + v[2] * cosY;
        const y2 = v[1] * cosX - z1 * sinX;
        const z2 = v[1] * sinX + z1 * cosX;
        return { x: cx + x1 * S, y: cy + y2 * S, z: z2 };
      };
      // cube edges
      const corners = [[-0.5,-0.5,-0.5],[0.5,-0.5,-0.5],[0.5,0.5,-0.5],[-0.5,0.5,-0.5],[-0.5,-0.5,0.5],[0.5,-0.5,0.5],[0.5,0.5,0.5],[-0.5,0.5,0.5]];
      const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      ctx.strokeStyle = "rgba(140,232,255,0.3)";
      ctx.lineWidth = 1.4;
      edges.forEach(([a, b]) => {
        const pa = project(corners[a]), pb = project(corners[b]);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });
      const sorted = sites.map((s) => ({ s, p: project(s) })).sort((a, b) => a.p.z - b.p.z);
      const rr = Math.min(18, S * (d.r / edgePm) * 2);
      sorted.forEach(({ p }) => {
        atom(ctx, p.x, p.y, rr * (0.8 + 0.2 * ((p.z + 1) / 2)), d.color, undefined, 0.6);
      });
      text(ctx, cell.name, cx, cy - S - 24, 12, "#8ce8ff", "center", 700);
      text(ctx, `a = ${edgePm.toFixed(1)} pm · atoms/cell = ${cell.atoms} · CN = ${cell.cn} · packing ${cell.packing}%`, cx, cy + S + 26, 10, "#ffcf5c", "center");
      text(ctx, `ρ = n·M/(Nₐ·a³) = ${density.toFixed(3)} g/cm³`, cx, cy + S + 42, 11, "#b6f24c", "center", 700);

      /* Bragg diffraction bench */
      const bxx = w * 0.62, byy = h * 0.28, bw = w - bxx - 24, bh = h - 130;
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.strokeRect(bxx, byy, bw, bh);
      text(ctx, "X-ray source", bxx + 6, byy + 14, 9, "#8ce8ff");
      // crystal planes
      for (let i = 0; i < 4; i++) {
        const y = byy + bh * 0.35 + i * 16;
        ctx.fillStyle = "rgba(140,232,255,0.18)";
        ctx.fillRect(bxx + 20, y, bw - 40, 3);
        for (let k = 0; k < 9; k++) atom(ctx, bxx + 26 + k * ((bw - 52) / 8), y, 4, d.color, undefined, 0.35);
      }
      const th = (theta * Math.PI) / 180;
      const hit = { x: bxx + bw * 0.5, y: byy + bh * 0.35 };
      const inX = hit.x - Math.cos(th) * 150, inY = hit.y - Math.sin(th) * 150;
      const outX = hit.x + Math.cos(th) * 150, outY = hit.y - Math.sin(th) * 150;
      ctx.strokeStyle = constructive ? "#b6f24c" : wavelengthToRgb(lambda * 2.6);
      ctx.lineWidth = 2.4;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = constructive ? 16 : 6;
      ctx.beginPath();
      ctx.moveTo(inX, inY);
      ctx.lineTo(hit.x, hit.y);
      ctx.lineTo(outX, outY);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // path difference marker
      const extra = 2 * dSpacing * Math.sin(th);
      text(ctx, `θ = ${theta.toFixed(1)}° · path difference 2d·sinθ = ${extra.toFixed(1)} pm · λ = ${lambda} pm`, bxx + 6, byy + bh + 18, 11, constructive ? "#b6f24c" : "#ffcf5c", "left", 700);
      text(ctx, constructive ? `CONSTRUCTIVE — 2d sinθ = nλ satisfied (n = ${(extra / lambda).toFixed(2)})` : "waves arrive out of step → they cancel", bxx + 6, byy + bh + 36, 11, constructive ? "#b6f24c" : "#ff4d6d");
      text(ctx, `target θ for n=1: ${braggTheta.toFixed(2)}°`, bxx + 6, byy + bh + 54, 10, "#b9a077");
      if (constructive) {
        goals.fire(SIM_GOALS.lattice[2]);
        ctx.fillStyle = `rgba(182,242,76,${0.12 + 0.1 * Math.sin(t * 6)})`;
        ctx.fillRect(bxx, byy, bw, bh);
      }
      if (cellIdx === 2) goals.fire(SIM_GOALS.lattice[1]);
    },
    [cell, cellIdx, d, edgePm, density, lambda, theta, braggTheta, constructive, sites, goals],
  );

  const loop = useCanvasLoop(draw, undefined, (pt) => {
    rot.current.dragging = pt.phase !== "up";
    if (pt.phase === "move") {
      rot.current.ry += pt.dx * 0.01;
      rot.current.rx += pt.dy * 0.01;
    }
  });

  return (
    <SimShell
      sim="lattice"
      title="Crystal Lattice Slicer & Bragg X-ray Diffraction"
      chapter="Ch.11"
      macro="A metal bar has a sharp density and a sharp melting point; shine X-rays on it and a film records a pattern of spots — the fingerprint of its lattice."
      symbolic="SC a = 2r · BCC a = 4r/√3 · FCC a = 4r/√2 · ρ = n·M/(Nₐ·a³) · Bragg: 2d·sinθ = nλ"
      micro="Atoms stack as spheres. FCC packs 74 % of space with 12 neighbours — which is why ductile metals (Cu, Al, Ag) are all face-centred cubic."
      goalNames={["Count atoms per cell", "Inspect the closest-packed cell", "Satisfy Bragg's law"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Drag to rotate the cell. Corner atoms count 1/8, edge 1/4, face 1/2, body 1 — that is where 'atoms per cell' comes from."
      controls={
        <>
          <div className="flex flex-wrap gap-1">
            {CELLS.map((c, i) => (
              <Btn key={c.name} small tone="ghost" active={i === cellIdx} onClick={() => setCellIdx(i)}>
                {c.name.split(" (")[1]?.replace(")", "") ?? c.name}
              </Btn>
            ))}
            {(["Al", "Fe", "Cu", "Na"] as const).map((m) => (
              <Btn key={m} small tone="ember" active={metal === m} onClick={() => setMetal(m)}>
                {m}
              </Btn>
            ))}
          </div>
          <Slider label="X-ray wavelength λ" value={lambda} min={50} max={300} step={1} unit="pm" digits={0} onChange={setLambda} />
          <Slider label="Glancing angle θ" value={theta} min={2} max={80} step={0.1} unit="°" digits={1} onChange={setTheta} accent="#b6f24c" />
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">atoms/cell =</span>
            {[1, 2, 3, 4, 6].map((n) => (
              <Btn key={n} small tone={guessAtoms === n ? (n === cell.atoms ? "acid" : "ember") : "ghost"} onClick={() => {
                setGuessAtoms(n);
                if (n === cell.atoms) { goals.fire(SIM_GOALS.lattice[0]); audio.play("success"); } else audio.play("fail");
              }}>
                {n}
              </Btn>
            ))}
            <input
              value={guessDensity}
              onChange={(e) => setGuessDensity(e.target.value)}
              placeholder="density g/cm³"
              className="eq w-36 rounded border border-white/15 bg-black/40 px-2 py-1 text-[12px] text-parchment-50 outline-none focus:border-spark-400/60"
            />
            <Btn tone="acid" onClick={() => {
              const v = parseFloat(guessDensity);
              if (!isNaN(v) && Math.abs(v - density) / density < 0.03) { goals.fire(SIM_GOALS.lattice[0]); audio.play("success"); }
              else audio.play("fail");
            }}>
              check ρ
            </Btn>

          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Edge a" value={`${edgePm.toFixed(1)} pm`} tone="#8ce8ff" />
          <Readout label="Atoms/cell" value={String(cell.atoms)} tone="#ffcf5c" />
          <Readout label="Density" value={`${density.toFixed(3)} g/cm³`} tone="#b6f24c" />
          <Readout label="Bragg θ (n=1)" value={`${braggTheta.toFixed(2)}°`} tone={constructive ? "#b6f24c" : "#ff4d6d"} />
        </>
      }
    />
  );
}
