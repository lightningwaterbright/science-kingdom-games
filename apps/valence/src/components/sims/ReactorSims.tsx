"use client";

/* ════════════════════════════════════════════════════════════════════════
   REACTION & FRONTIER labs: collision chamber + Le Châtelier equilibrium
   (Ch.13/14), galvanic & electrolytic cells (Ch.18/21), nuclear decay,
   fission chain reaction and radiation deflection (Ch.19), semiconductor
   band gap & LED (Ch.21/23), polymers / proteins / DNA (Ch.25).
   ════════════════════════════════════════════════════════════════════════ */

import { useCallback, useMemo, useRef, useState } from "react";
import {
  Btn, Readout, SimShell, Slider, arrow, atom, clear, dashed, grid, text,
  useCanvasLoop, useGoals, wavelengthToRgb, type SimProps,
} from "./common";
import { SIM_GOALS } from "@/data/chapters/types";
import { audio } from "@/engine/audio";
import { fx } from "@/engine/fx";
import { fmt } from "@/engine/rng";

const RGAS = 8.314;
const FARADAY = 96485;

/* ═════════════════ REACTION CHAMBER (Ch.13 kinetics · Ch.14 equilibrium) ══ */

interface Molecule { x: number; y: number; vx: number; vy: number; kind: "A" | "B" | "AB"; spin: number; phase: number; }

export function ReactorSim({ onGoal, preset }: SimProps) {
  const variant = (preset?.variant as "kinetics" | "equilibrium") ?? "kinetics";
  const [tempK, setTempK] = useState(400);
  const [ea, setEa] = useState(60);
  const [catalyst, setCatalyst] = useState(false);
  const [conc, setConc] = useState(26);
  const [stress, setStress] = useState<"none" | "addA" | "compress" | "heat">("none");
  const [dHsign, setDHsign] = useState<1 | -1>(-1);
  const goals = useGoals("reactor", onGoal);

  const mols = useRef<Molecule[]>([]);
  const stat = useRef({ collisions: 0, successes: 0, time: 0, rate: 0 });
  const eq = useRef({ nA: 20, nB: 20, nAB: 6, K: 0.6, Q: 0.15, volume: 1 });
  const [stats, setStats] = useState({ collisions: 0, successes: 0, rate: 0 });
  const [eqState, setEqState] = useState({ nA: 20, nB: 20, nAB: 6, Q: 0.15, K: 0.6 });
  const statsRef = useRef({ collisions: 0, successes: 0, rate: 0 });
  const eqStateRef = useRef({ nA: 20, nB: 20, nAB: 6, Q: 0.15, K: 0.6 });

  const EaEff = catalyst ? ea * 0.5 : ea;
  const kArr = Math.exp((-EaEff * 1000) / (RGAS * tempK));
  const fractionAbove = Math.exp((-EaEff * 1000) / (RGAS * tempK));

  const seed = useCallback(() => {
    mols.current = Array.from({ length: variant === "kinetics" ? conc : 46 }, (_, i) => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2,
      kind: variant === "kinetics" ? (i % 2 ? "A" : "B") : (i < eq.current.nA ? "A" : i < eq.current.nA + eq.current.nB ? "B" : "AB"),
      spin: Math.random() * 6.28, phase: Math.random() * 6.28,
    }));
    stat.current = { collisions: 0, successes: 0, time: 0, rate: 0 };
  }, [conc, variant]);
  useMemo(seed, [seed]);

  const applyStress = useCallback((s: typeof stress) => {
    setStress(s);
    if (s === "addA") eq.current.nA += 10;
    if (s === "compress") eq.current.volume = 0.55;
    if (s === "heat") setTempK((t) => Math.min(900, t + 180));
    audio.play("zap");
  }, []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const bx = 20, by = 26, bw = variant === "kinetics" ? w * 0.58 : w - 40, bh = h - 100;
      const speed = Math.sqrt(tempK / 300);

      if (variant === "kinetics") {
        ctx.strokeStyle = "rgba(140,232,255,0.32)";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
        text(ctx, "COLLISION CHAMBER — A (cyan, reactive face ▲) + B (coral, reactive face ●)", bx + 6, by - 8, 10, "#8ce8ff", "left", 700);
        while (mols.current.length < conc) mols.current.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, kind: mols.current.length % 2 ? "A" : "B", spin: 0, phase: 0 });
        while (mols.current.length > conc) mols.current.pop();

        for (const m of mols.current) {
          m.x += m.vx * dt * speed * 0.42;
          m.y += m.vy * dt * speed * 0.42;
          m.spin += dt * speed * 3;
          if (m.x < 0.02 || m.x > 0.98) { m.vx *= -1; m.x = Math.max(0.02, Math.min(0.98, m.x)); }
          if (m.y < 0.02 || m.y > 0.98) { m.vy *= -1; m.y = Math.max(0.02, Math.min(0.98, m.y)); }
        }
        // collisions
        for (let i = 0; i < mols.current.length; i++) {
          for (let j = i + 1; j < mols.current.length; j++) {
            const a = mols.current[i], b = mols.current[j];
            if (a.kind === b.kind || a.kind === "AB" || b.kind === "AB") continue;
            const dx = (a.x - b.x) * bw, dy = (a.y - b.y) * bh;
            const d = Math.hypot(dx, dy);
            if (d < 15) {
              stat.current.collisions++;
              const oriented = Math.cos(a.spin - b.spin) > 0.2;
              // Boltzmann chance of clearing the barrier. Real e^(−Ea/RT) is ~1e-8, so the
              // animation divides the exponent by 6 to make successes visible.
              const passes = oriented && Math.random() < Math.exp((-EaEff * 1000) / (RGAS * tempK * 6));
              if (passes) {
                stat.current.successes++;
                audio.play("zap");
                a.kind = "AB"; a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2;
                mols.current.splice(j, 1);
                if (mols.current.filter((q) => q.kind === "A").length < 3 || mols.current.filter((q) => q.kind === "B").length < 3) {
                  // replenish to keep the demo alive
                  mols.current.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, kind: "A", spin: 0, phase: 0 });
                  mols.current.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, kind: "B", spin: 0, phase: 0 });
                }
              } else {
                // dud bounce
                const nx = dx / (d || 1), ny = dy / (d || 1);
                a.vx = nx * 1.4; a.vy = ny * 1.4;
                b.vx = -nx * 1.4; b.vy = -ny * 1.4;
              }
              break;
            }
          }
        }
        for (const m of mols.current) {
          const px = bx + m.x * bw, py = by + m.y * bh;
          if (m.kind === "AB") {
            atom(ctx, px - 4, py, 5.5, "#3ddbd9", undefined, 0.6);
            atom(ctx, px + 4, py, 5.5, "#ff6b5a", undefined, 0.6);
          } else {
            atom(ctx, px, py, 6.4, m.kind === "A" ? "#3ddbd9" : "#ff6b5a", m.kind === "A" ? "A" : "B", 0.7);
            const fx = px + Math.cos(m.spin) * 11, fy = py + Math.sin(m.spin) * 11;
            ctx.fillStyle = m.kind === "A" ? "#b6f24c" : "#ffcf5c";
            ctx.beginPath();
            ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        /* energy profile with the Ea hurdle and the catalyst tunnel */
        const gx = bx + bw + 20, gy = by, gw = Math.max(140, w - gx - 18), gh = bh * 0.5;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.strokeRect(gx, gy, gw, gh);
        const peak = (k: number) => 0.12 + (k / 140) * 0.78;
        ctx.strokeStyle = "#ff8a4c";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const u = i / 100;
          const y = gy + gh - (0.2 + peak(ea) * Math.exp(-Math.pow((u - 0.5) * 4.4, 2))) * gh;
          i === 0 ? ctx.moveTo(gx + u * gw, y) : ctx.lineTo(gx + u * gw, y);
        }
        ctx.stroke();
        if (catalyst) {
          ctx.strokeStyle = "#b6f24c";
          dashed(ctx, true);
          ctx.beginPath();
          for (let i = 0; i <= 100; i++) {
            const u = i / 100;
            const y = gy + gh - (0.2 + peak(EaEff) * Math.exp(-Math.pow((u - 0.5) * 4.4, 2))) * gh;
            i === 0 ? ctx.moveTo(gx + u * gw, y) : ctx.lineTo(gx + u * gw, y);
          }
          ctx.stroke();
          dashed(ctx, false);
          text(ctx, "catalyst tunnel: same ΔH, lower Ea", gx + 6, gy + gh - 8, 9, "#b6f24c");
        }
        // Maxwell-Boltzmann shaded fraction above Ea
        text(ctx, `Ea = ${ea} kJ/mol${catalyst ? ` → ${EaEff.toFixed(0)} with catalyst` : ""}`, gx + 6, gy + 16, 10, "#ffcf5c", "left", 700);
        text(ctx, `fraction with E ≥ Ea = e^(−Ea/RT) = ${(fractionAbove * 100).toExponential(2)} %`, gx + 6, gy + 32, 10, "#8ce8ff");
        text(ctx, `k ∝ e^(−Ea/RT) = ${kArr.toExponential(2)}`, gx + 6, gy + 48, 10, "#b6f24c");

        // rate meter
        const ry = gy + gh + 24;
        const rate = stat.current.successes / Math.max(1, stat.current.collisions);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(gx, ry, gw, 16);
        ctx.fillStyle = "#b6f24c";
        ctx.fillRect(gx, ry, gw * Math.min(1, rate * 3), 16);
        text(ctx, `success rate ${stat.current.successes}/${stat.current.collisions}`, gx, ry + 32, 10, "#b6f24c");
        const ls = statsRef.current;
        if (ls.collisions !== stat.current.collisions || ls.successes !== stat.current.successes || Math.abs(ls.rate - rate * 100) > 0.5) {
          statsRef.current = { collisions: stat.current.collisions, successes: stat.current.successes, rate: rate * 100 };
          setStats({ ...statsRef.current });
        }
        if (stat.current.successes > 2) goals.fire(SIM_GOALS.reactor[0]);
        if (catalyst && stat.current.successes > 6) goals.fire(SIM_GOALS.reactor[1]);
      } else {
        /* Le Châtelier: A + B ⇌ AB */
        const V = eq.current.volume;
        ctx.strokeStyle = "rgba(140,232,255,0.32)";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw * V, bh);
        text(ctx, "EQUILIBRIUM CHAMBER — A + B ⇌ AB (forward exothermic when ΔH < 0)", bx + 6, by - 8, 10, "#8ce8ff", "left", 700);

        // interconvert particles to drive Q → K
        const K = eq.current.K * (dHsign < 0 ? (tempK > 500 ? 0.55 : 1.15) : (tempK > 500 ? 1.4 : 0.85));
        const Q = eq.current.nAB / Math.max(1e-6, (eq.current.nA * eq.current.nB) / (46 * V));
        eq.current.Q = Q;
        if (Q < K && eq.current.nA > 1 && eq.current.nB > 1 && Math.random() < dt * 1.6) {
          eq.current.nA--; eq.current.nB--; eq.current.nAB++;
          audio.play("bubble");
        } else if (Q > K && eq.current.nAB > 1 && Math.random() < dt * 1.6) {
          eq.current.nAB--; eq.current.nA++; eq.current.nB++;
        }
        while (mols.current.length < eq.current.nA + eq.current.nB + eq.current.nAB)
          mols.current.push({ x: Math.random() * V, y: Math.random(), vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, kind: "A", spin: 0, phase: 0 });
        while (mols.current.length > eq.current.nA + eq.current.nB + eq.current.nAB) mols.current.pop();
        let idxA = 0;
        for (const m of mols.current) {
          m.kind = idxA < eq.current.nA ? "A" : idxA < eq.current.nA + eq.current.nB ? "B" : "AB";
          idxA++;
          m.x += m.vx * dt * speed * 0.4; m.y += m.vy * dt * speed * 0.4;
          if (m.x < 0.02 || m.x > V - 0.02) { m.vx *= -1; m.x = Math.max(0.02, Math.min(V - 0.02, m.x)); }
          if (m.y < 0.02 || m.y > 0.98) { m.vy *= -1; m.y = Math.max(0.02, Math.min(0.98, m.y)); }
          const px = bx + m.x * bw, py = by + m.y * bh;
          if (m.kind === "AB") {
            atom(ctx, px - 4, py, 5.5, "#3ddbd9", undefined, 0.6);
            atom(ctx, px + 4, py, 5.5, "#ff6b5a", undefined, 0.6);
          } else atom(ctx, px, py, 6.2, m.kind === "A" ? "#3ddbd9" : "#ff6b5a", m.kind, 0.7);
        }
        // arrows sized by forward / reverse rate
        const fwd = Math.min(90, eq.current.nA * eq.current.nB * 0.12 * Math.exp(-EaEff / 200));
        const rev = Math.min(90, eq.current.nAB * 1.6 * Math.exp(-(EaEff + dHsign * 20) / 200));
        const ay = by + bh + 26;
        arrow(ctx, bx + 20, ay, bx + 20 + fwd, ay, "#b6f24c", 3);
        text(ctx, "forward", bx + 24 + fwd, ay + 4, 10, "#b6f24c");
        arrow(ctx, bx + bw - 20, ay + 18, bx + bw - 20 - rev, ay + 18, "#ff8a4c", 3);
        text(ctx, "reverse", bx + bw - 24 - rev, ay + 22, 10, "#ff8a4c", "right");
        text(ctx, `Q = ${Q.toFixed(3)}   K = ${K.toFixed(3)}   → ${Math.abs(Q - K) < 0.06 ? "AT EQUILIBRIUM" : Q < K ? "shifts RIGHT (forward)" : "shifts LEFT (reverse)"}`, bx, ay + 44, 12, Math.abs(Q - K) < 0.06 ? "#b6f24c" : "#ffcf5c", "left", 700);
        const le = eqStateRef.current;
        if (le.nA !== eq.current.nA || le.nB !== eq.current.nB || le.nAB !== eq.current.nAB || Math.abs(le.Q - Q) > 0.01 || Math.abs(le.K - K) > 0.01) {
          eqStateRef.current = { nA: eq.current.nA, nB: eq.current.nB, nAB: eq.current.nAB, Q, K };
          setEqState({ ...eqStateRef.current });
        }
        if (Math.abs(Q - K) < 0.08 && stress !== "none") goals.fire(SIM_GOALS.reactor[2]);
        if (stress === "heat" && tempK > 550) goals.fire(SIM_GOALS.reactor[0]);
        if (stress === "compress" && V < 0.9) goals.fire(SIM_GOALS.reactor[1]);
      }
      void t;
    },
    [variant, conc, tempK, ea, EaEff, kArr, fractionAbove, catalyst, stress, dHsign, goals],
  );

  const loop = useCanvasLoop(draw, seed);

  return (
    <SimShell
      sim="reactor"
      title={variant === "kinetics" ? "Collision Chamber — activation energy, orientation & the catalyst tunnel" : "Equilibrium Chamber — Le Châtelier's principle made visible"}
      chapter={variant === "kinetics" ? "Ch.13" : "Ch.14"}
      macro={variant === "kinetics" ? "A cool mixture of two gases does nothing for years; light a match and it detonates. Add platinum and it runs cold." : "Compress the Haber reactor and the gas turns into ammonia; heat it and the ammonia falls apart again."}
      symbolic={variant === "kinetics" ? "rate = Z·f·e^(−Ea/RT) · k = A·e^(−Ea/RT) · catalyst lowers Ea, never ΔH" : "Q = [AB]/([A][B]) · if Q < K net forward · K depends ONLY on T"}
      micro={variant === "kinetics" ? "Most collisions are duds: too slow, or the reactive faces point away. Only correctly oriented, energetic impacts cross the barrier." : "Rates are momentarily unequal, so concentrations drift until forward and reverse rates match again — that is dynamic equilibrium."}
      goalNames={["Cross the Ea hurdle", "Use the catalyst / compress", "Restore Q = K after a stress"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={variant === "kinetics" ? "Animation speed-up: the Boltzmann exponent is divided by 6 so you can see successes. Orientation matters as much as energy: watch the small face-dot on each particle. Misaligned pairs bounce apart even when they are fast." : "Stress the system, then watch Q slide back to K. Adding inert gas at constant volume changes nothing — concentrations are untouched."}
      controls={
        <>
          <Slider label="Temperature" value={tempK} min={150} max={900} step={5} unit="K" digits={0} onChange={setTempK} />
          {variant === "kinetics" ? (
            <>
              <Slider label="Activation energy Ea" value={ea} min={5} max={140} step={1} unit="kJ/mol" digits={0} onChange={setEa} accent="#ff8a4c" />
              <Slider label="Number of molecules" value={conc} min={8} max={60} step={1} digits={0} onChange={setConc} accent="#b6f24c" />
              <Btn tone="acid" active={catalyst} onClick={() => setCatalyst((c) => !c)}>
                {catalyst ? "catalyst IN" : "add catalyst"}
              </Btn>
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-1">
                <Btn tone="spark" onClick={() => applyStress("addA")}>+ inject A</Btn>
                <Btn tone="ember" onClick={() => applyStress("compress")}>⇲ compress volume</Btn>
                <Btn tone="acid" onClick={() => applyStress("heat")}>🔥 heat it</Btn>
                <Btn tone="ghost" onClick={() => { setStress("none"); eq.current.volume = 1; setTempK(400); }}>⟲ reset</Btn>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">ΔH of forward rxn</span>
                <Btn tone="ember" active={dHsign < 0} onClick={() => setDHsign(-1)}>exothermic</Btn>
                <Btn tone="spark" active={dHsign > 0} onClick={() => setDHsign(1)}>endothermic</Btn>
              </div>
            </>
          )}
        </>
      }
      readouts={
        variant === "kinetics" ? (
          <>
            <Readout label="Collisions" value={String(stats.collisions)} tone="#8ce8ff" />
            <Readout label="Successful" value={String(stats.successes)} tone="#b6f24c" />
            <Readout label="Success %" value={`${stats.rate.toFixed(1)} %`} tone="#ffcf5c" />
            <Readout label="Ea effective" value={`${EaEff.toFixed(0)} kJ/mol`} tone="#ff8a4c" />
          </>
        ) : (
          <>
            <Readout label="A / B / AB" value={`${eqState.nA} / ${eqState.nB} / ${eqState.nAB}`} tone="#8ce8ff" />
            <Readout label="Q" value={eqState.Q.toFixed(3)} tone="#ffcf5c" />
            <Readout label="K" value={eqState.K.toFixed(3)} tone="#b6f24c" />
            <Readout label="Volume" value={`${eq.current.volume.toFixed(2)}×`} tone="#ff8a4c" />
          </>
        )
      }
    />
  );
}

/* ══════════════════════ ELECTROCHEMICAL CELL (Ch.18/21) ══════════════════ */

const HALF_CELLS = [
  { sym: "Zn", ion: "Zn²⁺", e0: -0.76, n: 2, M: 65.38, color: "#9fb3c8" },
  { sym: "Cu", ion: "Cu²⁺", e0: 0.34, n: 2, M: 63.55, color: "#d98a5a" },
  { sym: "Ag", ion: "Ag⁺", e0: 0.8, n: 1, M: 107.87, color: "#dfe6ef" },
  { sym: "Fe", ion: "Fe²⁺", e0: -0.44, n: 2, M: 55.85, color: "#e0913f" },
  { sym: "Mg", ion: "Mg²⁺", e0: -2.37, n: 2, M: 24.31, color: "#dfe6ef" },
];

export function CellSim({ onGoal, preset }: SimProps) {
  const variant = (preset?.variant as "galvanic" | "electrolytic") ?? "galvanic";
  const [anodeIdx, setAnodeIdx] = useState(0);
  const [cathodeIdx, setCathodeIdx] = useState(1);
  const [anodeConc, setAnodeConc] = useState(1);
  const [cathodeConc, setCathodeConc] = useState(1);
  const [bridge, setBridge] = useState(true);
  const [current, setCurrent] = useState(2.5);
  const [seconds, setSeconds] = useState(600);
  const goals = useGoals("cell", onGoal);

  const an = HALF_CELLS[anodeIdx];
  const ca = HALF_CELLS[cathodeIdx];
  const n = an.n === ca.n ? an.n : an.n * ca.n; // lcm for 1 and 2 electrons
  const e0Cell = ca.e0 - an.e0;
  const Q = anodeConc ** (n / an.n) / Math.max(1e-9, cathodeConc ** (n / ca.n));
  const eNernst = e0Cell - (0.0592 / n) * Math.log10(Q);
  const running = bridge && eNernst > 0;
  const dG = -n * FARADAY * eNernst / 1000; // kJ/mol
  const charge = current * seconds;
  const deposited = variant === "electrolytic"
    ? (charge / FARADAY) * (ca.M / ca.n)
    : (charge / FARADAY) * (ca.M / ca.n);
  const anodeMass = (charge / FARADAY) * (an.M / an.n);

  const p = useRef({ flow: 0, anodeH: 1, cathodeH: 1 });
  const removedRef = useRef(false);
  if (!bridge) removedRef.current = true;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const beakerW = Math.min(180, w * 0.3), beakerH = h * 0.46;
      const y0 = h - beakerH - 34;
      const lx = 30, rx = w - beakerW - 30;
      p.current.flow += dt * (running ? 2.4 : 0);

      // anode shrinks, cathode grows
      const anH = Math.max(0.35, 1 - t * (running ? 0.006 : 0));
      const caH = Math.min(1.6, 1 + t * (running ? 0.006 : 0));

      [[lx, an, "anode", anH, anodeConc], [rx, ca, "cathode", caH, cathodeConc]].forEach(([x, cell, role, hh, conc]) => {
        const c = cell as typeof an;
        const height = beakerH * (hh as number);
        ctx.strokeStyle = "rgba(180,230,255,0.35)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x as number, y0, beakerW, beakerH);
        ctx.fillStyle = c.sym === "Cu" ? "rgba(77,141,255,0.18)" : c.sym === "Zn" ? "rgba(159,179,200,0.16)" : "rgba(182,242,76,0.14)";
        ctx.fillRect(x as number + 2, y0 + beakerH * 0.22, beakerW - 4, beakerH * 0.78);
        // electrode
        const ex = (x as number) + beakerW / 2;
        ctx.fillStyle = c.color;
        ctx.fillRect(ex - 11, y0 + beakerH - height, 22, height * 0.8);
        text(ctx, `${c.sym} electrode (${role})`, ex, y0 + beakerH + 18, 10, "#ffcf5c", "center", 700);
        text(ctx, `${c.ion} ${(conc as number).toFixed(2)} M`, ex, y0 + beakerH + 32, 9, "#8ce8ff", "center");
        // ions in solution
        for (let i = 0; i < 14; i++) {
          const ix = (x as number) + 12 + ((i * 37 + t * 24) % (beakerW - 24));
          const iy = y0 + beakerH * 0.3 + ((i * 53 + Math.sin(t + i) * 20) % (beakerH * 0.6));
          atom(ctx, ix, iy, 3.4, i % 3 === 0 ? "#7dff8a" : c.color, undefined, 0.4);
        }
        // half-reaction label
        text(ctx, role === "anode" ? `${c.sym} → ${c.ion} + ${c.n}e⁻  (oxidation)` : `${c.ion} + ${c.n}e⁻ → ${c.sym}  (reduction)`, ex, y0 - 8, 9, role === "anode" ? "#ff8a4c" : "#b6f24c", "center");
      });

      // external wire + voltmeter
      const wireY = 44;
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx + beakerW / 2, y0 - 20);
      ctx.lineTo(lx + beakerW / 2, wireY);
      ctx.lineTo(rx + beakerW / 2, wireY);
      ctx.lineTo(rx + beakerW / 2, y0 - 20);
      ctx.stroke();
      ctx.fillStyle = "#0b0f18";
      ctx.strokeStyle = "#ffcf5c";
      ctx.lineWidth = 2;
      const vx = w / 2, vy = wireY;
      ctx.beginPath();
      ctx.arc(vx, vy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      text(ctx, running ? `${eNernst.toFixed(3)} V` : "0.000 V", vx, vy + 4, 11, running ? "#b6f24c" : "#ff4d6d", "center", 700);
      text(ctx, "voltmeter", vx, vy + 40, 9, "#b9a077", "center");

      // electrons flowing along the wire
      if (running) {
        for (let k = 0; k < 12; k++) {
          const prog = ((p.current.flow * 0.35 + k / 12) % 1);
          const totalLen = (y0 - 20 - wireY) * 2 + (rx - lx) + beakerW;
          let d = prog * totalLen;
          let px = 0, py = 0;
          const seg1 = y0 - 20 - wireY;
          if (d < seg1) { px = lx + beakerW / 2; py = y0 - 20 - d; }
          else if (d < seg1 + (rx - lx)) { px = lx + beakerW / 2 + (d - seg1); py = wireY; }
          else if (d < seg1 * 2 + (rx - lx)) { px = rx + beakerW / 2; py = wireY + (d - seg1 - (rx - lx)); }
          else { px = rx + beakerW / 2; py = y0 - 20; }
          atom(ctx, px, py, 3.4, "#8ce8ff", undefined, 1.4);
        }
        text(ctx, "e⁻ flow anode → cathode through the wire", vx, wireY - 14, 9, "#8ce8ff", "center");
        goals.fire(SIM_GOALS.cell[0]);
      } else {
        text(ctx, bridge ? "E ≤ 0 — not spontaneous in this direction; swap the electrodes" : "NO SALT BRIDGE — charge builds up and the cell stops dead", vx, wireY - 14, 10, "#ff4d6d", "center", 700);
      }

      // salt bridge
      if (bridge) {
        ctx.strokeStyle = "rgba(255,207,92,0.6)";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(lx + beakerW - 6, y0 + beakerH * 0.3);
        ctx.quadraticCurveTo(w / 2, y0 - 40, rx + 6, y0 + beakerH * 0.3);
        ctx.stroke();
        text(ctx, "salt bridge (KNO₃)", w / 2, y0 + beakerH * 0.06, 9, "#ffcf5c", "center");
        for (let k = 0; k < 8; k++) {
          const prog = ((t * 0.18 + k / 8) % 1);
          const bx = lx + beakerW - 6 + prog * (rx - lx - beakerW + 12);
          const byy = y0 + beakerH * 0.3 - Math.sin(prog * Math.PI) * (beakerH * 0.3 + 40);
          atom(ctx, bx, byy, 3, prog < 0.5 ? "#7dff8a" : "#ff6b5a", undefined, 0.8);
        }
        text(ctx, "anions → anode · cations → cathode", w / 2, y0 + beakerH * 0.3 - 60, 9, "#b6f24c", "center");
        if (running && removedRef.current) goals.fire(SIM_GOALS.cell[1]);
      }
      if (Math.abs(eNernst - e0Cell) > 0.02 && running) goals.fire(SIM_GOALS.cell[2]);
    },
    [an, ca, anodeConc, cathodeConc, bridge, running, eNernst, e0Cell, goals],
  );

  const loop = useCanvasLoop(draw, () => { p.current.flow = 0; });

  return (
    <SimShell
      sim="cell"
      title={variant === "galvanic" ? "Galvanic Cell — Zn/Cu Daniell cell with live Nernst response" : "Electrolytic Cell — forcing a non-spontaneous reaction with Faraday's law"}
      chapter={variant === "galvanic" ? "Ch.18" : "Ch.18 · Ch.21"}
      macro="A copper strip thickens and brightens while the zinc bar quietly dissolves; a voltmeter between them reads 1.10 V and slowly sags as the cell runs down."
      symbolic={`E°cell = E°cathode − E°anode = ${e0Cell.toFixed(2)} V · E = E° − (0.0592/n)·log Q · ΔG° = −nFE° · Q = I·t · m = I·t·M/(n·F)`}
      micro="Oxidation frees electrons at the anode; they can only reach the cathode through the wire. The salt bridge carries ions so neither beaker becomes charged."
      goalNames={["Start the electron flow", "See salt-bridge ion migration", "Move E off E° with concentration"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={variant === "electrolytic" ? `Faraday: ${charge.toFixed(0)} C deposits ${deposited.toFixed(3)} g of ${ca.sym} and dissolves ${anodeMass.toFixed(3)} g of ${an.sym}. Aluminium smelting (Hall–Héroult) is this on a megawatt scale.` : "Remove the salt bridge and the cell dies within seconds: charge separation cancels the potential. Concentration cells work with E° = 0 and Q ≠ 1."}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">anode</span>
            {HALF_CELLS.map((c, i) => (
              <Btn key={c.sym + "a"} small tone="ember" active={anodeIdx === i} onClick={() => setAnodeIdx(i)}>{c.sym}</Btn>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">cathode</span>
            {HALF_CELLS.map((c, i) => (
              <Btn key={c.sym + "c"} small tone="acid" active={cathodeIdx === i} onClick={() => setCathodeIdx(i)}>{c.sym}</Btn>
            ))}
          </div>
          <Slider label={`[${an.ion}] at anode`} value={anodeConc} min={0.001} max={3} step={0.001} unit="M" digits={3} onChange={setAnodeConc} accent="#ff8a4c" />
          <Slider label={`[${ca.ion}] at cathode`} value={cathodeConc} min={0.001} max={3} step={0.001} unit="M" digits={3} onChange={setCathodeConc} accent="#b6f24c" />
          {variant === "electrolytic" && (
            <>
              <Slider label="Current I" value={current} min={0.1} max={20} step={0.1} unit="A" digits={1} onChange={setCurrent} />
              <Slider label="Time t" value={seconds} min={30} max={7200} step={30} unit="s" digits={0} onChange={setSeconds} accent="#ffcf5c" />
            </>
          )}
          <Btn tone="spark" active={bridge} onClick={() => setBridge((b) => !b)}>
            salt bridge {bridge ? "IN" : "REMOVED"}
          </Btn>
        </>
      }
      readouts={
        <>
          <Readout label="E°cell" value={`${e0Cell.toFixed(3)} V`} tone="#8ce8ff" />
          <Readout label="E (Nernst)" value={`${eNernst.toFixed(3)} V`} tone={running ? "#b6f24c" : "#ff4d6d"} />
          <Readout label="Q" value={Q.toExponential(2)} tone="#ffcf5c" />
          <Readout label="ΔG" value={`${fmt(dG, 3)} kJ/mol`} tone={dG < 0 ? "#b6f24c" : "#ff4d6d"} />
          <Readout label="Charge passed" value={`${charge.toFixed(0)} C`} tone="#8ce8ff" />
          <Readout label={`${ca.sym} deposited`} value={`${deposited.toFixed(3)} g`} tone="#ffcf5c" />
        </>
      }
    />
  );
}

/* ══════════════════════════ NUCLEAR LAB (Ch.19) ══════════════════════════ */

export function NuclearSim({ onGoal, preset }: SimProps) {
  const variant = (preset?.variant as "decay" | "chain" | "deflect") ?? "chain";
  const [halfLife, setHalfLife] = useState(6);
  const [nuclei, setNuclei] = useState(64);
  const [rods, setRods] = useState(0.4);
  const [particle, setParticle] = useState<"alpha" | "beta" | "gamma">("alpha");
  const goals = useGoals("nuclear", onGoal);

  const remaining = useRef<number[]>([]);
  const neutrons = useRef<{ x: number; y: number; vx: number; vy: number; alive: boolean }[]>([]);
  const cores = useRef<{ x: number; y: number; split: boolean; flash: number }[]>([]);
  const stat = useRef({ fissions: 0, generation: 0, k: 0 });
  const [display, setDisplay] = useState({ left: 64, fissions: 0, k: 0, activity: 0 });
  const displayRef = useRef({ left: 64, fissions: 0, k: 0, activity: 0 });

  const seed = useCallback(() => {
    cores.current = Array.from({ length: nuclei }, (_, i) => ({
      x: 0.1 + ((i * 7) % 9) * 0.09 + Math.random() * 0.02,
      y: 0.12 + Math.floor(i / 9) * 0.15 + Math.random() * 0.03,
      split: false,
      flash: 0,
    }));
    neutrons.current = [];
    stat.current = { fissions: 0, generation: 0, k: 0 };
    remaining.current = [];
  }, [nuclei]);
  useMemo(seed, [seed]);

  const fireNeutron = useCallback(() => {
    neutrons.current.push({ x: 0.02, y: 0.5, vx: 0.55, vy: (Math.random() - 0.5) * 0.1, alive: true });
    audio.play("zap");
  }, []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(255,77,109,0.05)");
      const bx = 20, by = 26, bw = w - 40, bh = h - 90;

      if (variant === "chain") {
        ctx.strokeStyle = "rgba(255,138,76,0.3)";
        ctx.strokeRect(bx, by, bw, bh);
        text(ctx, `U-235 lattice · control rods inserted ${(rods * 100).toFixed(0)} %`, bx + 6, by - 8, 10, "#ff8a4c", "left", 700);
        // control rods
        for (let i = 0; i < 4; i++) {
          const x = bx + bw * (0.18 + i * 0.22);
          ctx.fillStyle = "rgba(184,196,217,0.55)";
          ctx.fillRect(x - 7, by, 14, bh * rods);
        }
        for (const c of cores.current) {
          const x = bx + c.x * bw, y = by + c.y * bh;
          c.flash = Math.max(0, c.flash - dt * 2);
          if (c.split) {
            ctx.fillStyle = `rgba(255,207,92,${0.25 + c.flash * 0.5})`;
            ctx.beginPath();
            ctx.arc(x - 6, y, 6, 0, Math.PI * 2);
            ctx.arc(x + 6, y, 5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            atom(ctx, x, y, 9, "#b6f24c", "U", 0.6 + c.flash);
          }
        }
        for (const nt of neutrons.current) {
          if (!nt.alive) continue;
          nt.x += nt.vx * dt;
          nt.y += nt.vy * dt;
          // absorbed by control rods
          for (let i = 0; i < 4; i++) {
            const rx = 0.18 + i * 0.22;
            if (Math.abs(nt.x - rx) < 0.02 && nt.y < rods) { nt.alive = false; break; }
          }
          if (nt.x > 1 || nt.y < 0 || nt.y > 1) nt.alive = false;
          for (const c of cores.current) {
            if (c.split) continue;
            if (Math.hypot(c.x - nt.x, c.y - nt.y) < 0.035) {
              c.split = true;
              c.flash = 1;
              nt.alive = false;
              stat.current.fissions++;
              audio.play("arc");
              const emit = 2 + Math.floor(Math.random() * 2);
              for (let k = 0; k < emit; k++) {
                const a = Math.random() * Math.PI * 2;
                neutrons.current.push({ x: c.x, y: c.y, vx: Math.cos(a) * 0.45, vy: Math.sin(a) * 0.45, alive: true });
              }
              break;
            }
          }
          if (nt.alive) atom(ctx, bx + nt.x * bw, by + nt.y * bh, 3.4, "#8ce8ff", undefined, 1.6);
        }
        neutrons.current = neutrons.current.filter((x) => x.alive);
        const live = neutrons.current.length;
        stat.current.k = live / Math.max(1, stat.current.fissions || 1);
        const left = cores.current.filter((c) => !c.split).length;
        const ld = displayRef.current;
        if (ld.left !== left || ld.fissions !== stat.current.fissions || ld.activity !== live) {
          displayRef.current = { left, fissions: stat.current.fissions, k: stat.current.k, activity: live };
          setDisplay({ ...displayRef.current });
        }
        text(ctx, `fissions ${stat.current.fissions} · free neutrons ${live} · k_eff ≈ ${stat.current.k.toFixed(2)}`, bx + 6, by + bh + 18, 12, "#ffcf5c", "left", 700);
        text(ctx, live > 12 ? "SUPERCRITICAL — the chain is running away (bomb)" : live > 3 ? "CRITICAL — self-sustaining chain (reactor)" : "SUBCRITICAL — the reaction dies out", bx + 6, by + bh + 38, 11, live > 12 ? "#ff4d6d" : live > 3 ? "#b6f24c" : "#8ce8ff", "left", 700);
        if (stat.current.fissions > 3) goals.fire(SIM_GOALS.nuclear[1]);
        if (live > 14) {
          goals.fire(SIM_GOALS.nuclear[2]);
          fx.critical();
        }
      }

      if (variant === "decay") {
        remaining.current.push(100 * Math.pow(0.5, t / halfLife));
        if (remaining.current.length > 400) remaining.current.shift();
        // decay curve
        const gx = bx, gy = by, gw = bw * 0.52, gh = bh;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.strokeRect(gx, gy, gw, gh);
        ctx.strokeStyle = "#37cdf2";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        remaining.current.forEach((v, i) => {
          const x = gx + (i / 400) * gw;
          const y = gy + gh - (v / 100) * gh;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
        [1, 2, 3].forEach((n) => {
          const y = gy + gh - (100 / 2 ** n / 100) * gh;
          dashed(ctx, true);
          ctx.strokeStyle = "rgba(255,207,92,0.4)";
          ctx.beginPath();
          ctx.moveTo(gx, y);
          ctx.lineTo(gx + gw, y);
          ctx.stroke();
          dashed(ctx, false);
          text(ctx, `${(100 / 2 ** n).toFixed(0)} %`, gx - 6, y + 4, 9, "#ffcf5c", "right");
        });
        text(ctx, "N = N₀·(1/2)^(t/t½) · ln N = ln N₀ − λt · λ = 0.693/t½", gx + 6, gy + 18, 10, "#ffcf5c");
        // popping nuclei
        const px = gx + gw + 26, pw = w - px - 24;
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.strokeRect(px, gy, pw, gh);
        const live = Math.round(nuclei * Math.pow(0.5, t / halfLife));
        for (let i = 0; i < nuclei; i++) {
          const x = px + 10 + ((i % 8) * (pw - 20)) / 7;
          const y = gy + 14 + Math.floor(i / 8) * 22;
          if (y > gy + gh - 8) break;
          atom(ctx, x, y, 7, i < live ? "#b6f24c" : "#4b5875", i < live ? "U" : "Pb", 0.4);
        }
        text(ctx, `${live} undecayed of ${nuclei} · activity A = λN = ${fmt((0.693 / halfLife) * live, 3)} /s`, px + 6, gy + gh + 18, 11, "#8ce8ff", "left", 700);
        const ld2 = displayRef.current;
        if (ld2.left !== live) {
          displayRef.current = { left: live, fissions: 0, k: 0, activity: (0.693 / halfLife) * live };
          setDisplay({ ...displayRef.current });
        }
        if (live <= nuclei / 2 && live > nuclei / 2 - 3) goals.fire(SIM_GOALS.nuclear[0]);
      }

      if (variant === "deflect") {
        const cx = bx + bw * 0.12, cy = by + bh / 2;
        atom(ctx, cx, cy, 12, "#b6f24c", "☢", 1);
        text(ctx, "source", cx, cy + 28, 9, "#b9a077", "center");
        // field region
        const fieldX = cx + 60, fw = bw * 0.5;
        ctx.fillStyle = "rgba(55,205,242,0.06)";
        ctx.fillRect(fieldX, by, fw, bh);
        ctx.strokeStyle = "rgba(140,232,255,0.3)";
        ctx.strokeRect(fieldX, by, fw, bh);
        text(ctx, "E-field: top plate + , bottom plate −", fieldX + 8, by + 16, 10, "#8ce8ff");
        for (let i = 0; i < 6; i++) {
          const x = fieldX + 20 + i * ((fw - 40) / 5);
          arrow(ctx, x, by + 14, x, by + bh - 14, "rgba(255,138,76,0.35)", 1.2);
        }
        const specs = {
          alpha: { q: 2, m: 7300, color: "#ff8a4c", label: "α = ⁴₂He²⁺ (heavy, +2)" },
          beta: { q: -1, m: 1, color: "#8ce8ff", label: "β⁻ = electron (light, −1)" },
          gamma: { q: 0, m: 0, color: "#b6f24c", label: "γ = photon (no charge)" },
        }[particle];
        const bend = specs.q * 60 / Math.max(0.4, specs.m / 1000);
        ctx.strokeStyle = specs.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = specs.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(cx + 12, cy);
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = cx + 12 + u * (fw + 90);
          const y = cy + bend * u * u * (x > fieldX ? 1 : 0.1); // +y is toward the − plate
          ctx.lineTo(Math.min(x, w - 24), Math.max(by + 6, Math.min(by + bh - 6, y)));
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        text(ctx, specs.label, cx, by + bh + 20, 11, specs.color, "left", 700);
        text(ctx, particle === "gamma" ? "γ is undeflected — it has no charge" : particle === "alpha" ? "α bends slightly toward the negative plate (huge mass)" : "β⁻ whips toward the positive plate (tiny mass)", cx, by + bh + 40, 11, "#ffcf5c", "left", 700);
        goals.fire(SIM_GOALS.nuclear[2]);
        void 0;
      }
      void t;
    },
    [variant, halfLife, nuclei, rods, particle, goals],
  );

  const loop = useCanvasLoop(draw, seed);

  return (
    <SimShell
      sim="nuclear"
      title={variant === "chain" ? "U-235 Fission Chain Reaction & Control Rods" : variant === "decay" ? "Radioactive Decay — half-life kinetics in real time" : "Radiation Deflector — α, β and γ in crossed fields"}
      chapter="Ch.19"
      macro={variant === "chain" ? "One neutron enters a uranium pile and the whole block lights up in a cascade — or fizzles out, depending on geometry and the rods." : variant === "decay" ? "A Geiger counter clicks fast at first, then slower and slower, never quite reaching zero." : "A radioactive source in a magnetic field paints three separate tracks on a photographic plate."}
      symbolic={variant === "chain" ? "²³⁵U + ¹n → ¹⁴¹Ba + ⁹²Kr + 3¹n · k_eff = neutrons produced / neutrons lost · ΔE = Δm·c²" : variant === "decay" ? "N = N₀e^(−λt) · t½ = 0.693/λ · A = λN" : "F = qvB · r = mv/(qB)"}
      micro={variant === "chain" ? "Each fission releases 200 MeV and 2–3 fast neutrons. Absorb them with boron rods and the chain stops; let them multiply and it runs away." : variant === "decay" ? "Every nucleus has a fixed probability of decay per second; the population halves on schedule even though individual decays are random." : "Charge-to-mass ratio decides everything: α is 7300× heavier than β, so it barely curves."}
      goalNames={["Reach one half-life", "Sustain the chain reaction", "Go supercritical / identify a track"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={variant === "chain" ? "Press FIRE to inject a neutron. Pull the rods out to raise k_eff; push them in to poison the chain. Critical mass is where neutron production equals loss." : variant === "decay" ? "Radiocarbon dating: measure the remaining ¹⁴C fraction, then t = (t½/0.693)·ln(N₀/N). For ¹⁴C t½ = 5730 a." : "Becquerel (Bq) = 1 decay/s · gray (Gy) = J/kg absorbed · sievert (Sv) = Gy × biological weighting."}
      controls={
        <>
          {variant === "chain" && (
            <>
              <Btn tone="acid" onClick={fireNeutron}>⚡ FIRE neutron</Btn>
              <Slider label="Control rod insertion" value={rods} min={0} max={1} step={0.01} digits={2} onChange={setRods} accent="#b8c4d9" />
              <Slider label="U-235 nuclei in lattice" value={nuclei} min={9} max={80} step={1} digits={0} onChange={setNuclei} />
              <Btn tone="ghost" onClick={seed}>⟲ reload core</Btn>
            </>
          )}
          {variant === "decay" && (
            <>
              <Slider label="Half-life t½" value={halfLife} min={1} max={40} step={0.5} unit="s" digits={1} onChange={setHalfLife} />
              <Slider label="N₀ nuclei" value={nuclei} min={16} max={96} step={8} digits={0} onChange={setNuclei} accent="#b6f24c" />
              <Btn tone="ghost" onClick={seed}>⟲ restart</Btn>
            </>
          )}
          {variant === "deflect" && (
            <div className="flex flex-wrap gap-1">
              {(["alpha", "beta", "gamma"] as const).map((q) => (
                <Btn key={q} tone={particle === q ? "spark" : "ghost"} active={particle === q} onClick={() => setParticle(q)}>
                  {q === "alpha" ? "α" : q === "beta" ? "β⁻" : "γ"}
                </Btn>
              ))}
            </div>
          )}
        </>
      }
      readouts={
        <>
          {variant === "chain" && (
            <>
              <Readout label="Intact nuclei" value={String(display.left)} tone="#b6f24c" />
              <Readout label="Fissions" value={String(display.fissions)} tone="#ffcf5c" />
              <Readout label="Free neutrons" value={String(display.activity)} tone="#8ce8ff" />
              <Readout label="k_eff" value={display.k.toFixed(2)} tone={display.k > 1 ? "#ff4d6d" : "#b6f24c"} />
            </>
          )}
          {variant === "decay" && (
            <>
              <Readout label="Undecayed" value={String(display.left)} tone="#b6f24c" />
              <Readout label="λ" value={`${(0.693 / halfLife).toFixed(3)} s⁻¹`} tone="#8ce8ff" />
              <Readout label="Activity" value={`${display.activity.toFixed(2)} Bq`} tone="#ffcf5c" />
            </>
          )}
          {variant === "deflect" && (
            <>
              <Readout label="Particle" value={particle} tone="#ff8a4c" />
              <Readout label="Charge" value={particle === "alpha" ? "+2" : particle === "beta" ? "−1" : "0"} tone="#8ce8ff" />
              <Readout label="Deflection" value={particle === "gamma" ? "none" : particle === "beta" ? "large" : "small"} tone="#b6f24c" />
            </>
          )}
        </>
      }
    />
  );
}

/* ══════════════════════ SEMICONDUCTOR / BAND GAP (Ch.21·23) ══════════════ */

export function BandSim({ onGoal }: SimProps) {
  const [gap, setGap] = useState(1.8);
  const [doping, setDoping] = useState<"none" | "n" | "p">("none");
  const [voltage, setVoltage] = useState(0);
  const [tempK, setTempK] = useState(300);
  const goals = useGoals("band", onGoal);

  const lam = 1240 / gap; // nm from eV
  const forward = doping !== "none" && voltage > 0.6;
  const thermal = Math.exp(-gap * 96485 / (2 * RGAS * tempK));

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const bx = 24, bw = w * 0.5, gy = 30;
      const vbY = h - 120, cbY = vbY - 40 - gap * 55;
      // valence band
      ctx.fillStyle = "rgba(77,141,255,0.3)";
      ctx.fillRect(bx, vbY, bw, 40);
      text(ctx, "VALENCE BAND (full)", bx + 6, vbY + 26, 10, "#8ce8ff", "left", 700);
      // conduction band
      ctx.fillStyle = "rgba(182,242,76,0.25)";
      ctx.fillRect(bx, cbY - 40, bw, 40);
      text(ctx, "CONDUCTION BAND (empty at 0 K)", bx + 6, cbY - 14, 10, "#b6f24c", "left", 700);
      // gap
      dashed(ctx, true);
      ctx.strokeStyle = "rgba(255,207,92,0.5)";
      ctx.beginPath();
      ctx.moveTo(bx, cbY);
      ctx.lineTo(bx + bw, cbY);
      ctx.moveTo(bx, vbY);
      ctx.lineTo(bx + bw, vbY);
      ctx.stroke();
      dashed(ctx, false);
      arrow(ctx, bx + bw * 0.5, vbY, bx + bw * 0.5, cbY, "#ffcf5c", 2.4);
      text(ctx, `E_g = ${gap.toFixed(2)} eV`, bx + bw * 0.5 + 8, (vbY + cbY) / 2, 11, "#ffcf5c", "left", 700);

      // doping levels
      if (doping === "n") {
        ctx.fillStyle = "rgba(125,255,138,0.5)";
        ctx.fillRect(bx + bw * 0.2, cbY + 8, bw * 0.25, 4);
        text(ctx, "donor level (P in Si) — electrons one hop below CB", bx + 6, cbY + 26, 10, "#7dff8a");
      }
      if (doping === "p") {
        ctx.fillStyle = "rgba(255,107,90,0.5)";
        ctx.fillRect(bx + bw * 0.2, vbY - 12, bw * 0.25, 4);
        text(ctx, "acceptor level (B in Si) — holes one hop above VB", bx + 6, vbY - 18, 10, "#ff6b5a");
      }

      // excited electrons & holes
      const excited = Math.min(14, Math.floor(thermal * 4e5));
      for (let i = 0; i < excited; i++) {
        const x = bx + 14 + ((i * 67 + t * 40) % (bw - 28));
        atom(ctx, x, cbY - 20 + Math.sin(t * 3 + i) * 8, 3.6, "#b6f24c", undefined, 1.2);
        atom(ctx, x + 10, vbY + 20 + Math.cos(t * 3 + i) * 6, 3.2, "#ff4d6d", undefined, 0.8);
      }
      text(ctx, `thermally promoted carriers ∝ e^(−E_g/2kT) = ${thermal.toExponential(2)}`, bx + 6, h - 30, 10, "#8ce8ff");

      // LED / p-n junction panel
      const jx = bx + bw + 34, jw = Math.max(150, w - jx - 24);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.strokeRect(jx, gy, jw, h - 150);
      ctx.fillStyle = "rgba(125,255,138,0.18)";
      ctx.fillRect(jx + 8, gy + (h - 150) * 0.4, jw * 0.4, (h - 150) * 0.2);
      ctx.fillStyle = "rgba(255,107,90,0.18)";
      ctx.fillRect(jx + jw * 0.5, gy + (h - 150) * 0.4, jw * 0.4, (h - 150) * 0.2);
      text(ctx, "n-type", jx + 14, gy + (h - 150) * 0.38, 10, "#7dff8a");
      text(ctx, "p-type", jx + jw - 14, gy + (h - 150) * 0.38, 10, "#ff6b5a", "right");
      text(ctx, "depletion zone", jx + jw / 2, gy + (h - 150) * 0.62, 9, "#ffcf5c", "center");
      if (forward) {
        for (let i = 0; i < 10; i++) {
          const prog = ((t * 0.8 + i / 10) % 1);
          const y = gy + (h - 150) * 0.5;
          const x = jx + 10 + prog * (jw - 20);
          atom(ctx, x, y + Math.sin(prog * 8) * 4, 3.4, "#8ce8ff", undefined, 1.4);
          if (prog > 0.45 && prog < 0.6) {
            ctx.strokeStyle = wavelengthToRgb(lam);
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let k = 0; k < 20; k++) ctx.lineTo(x + k * 3, y - 20 - k * 2 + Math.sin(k * 1.2 - t * 20) * 5);
            ctx.stroke();
          }
        }
        text(ctx, `LED ON — recombination emits λ = 1240/E_g = ${lam.toFixed(0)} nm`, jx + 8, gy + h - 140, 11, wavelengthToRgb(lam), "left", 700);
        goals.fire(SIM_GOALS.band[2]);
      } else {
        text(ctx, doping === "none" ? "make a junction first: dope n-type and p-type" : "forward-bias the junction (V > ~0.6 V) to light it", jx + 8, gy + h - 140, 11, "#ff4d6d", "left", 700);
      }
      if (doping !== "none") goals.fire(SIM_GOALS.band[1]);
      if (gap < 3.0 && gap > 0.5) goals.fire(SIM_GOALS.band[0]);
      void dt;
    },
    [gap, doping, voltage, tempK, thermal, lam, forward, goals],
  );

  const loop = useCanvasLoop(draw);

  return (
    <SimShell
      sim="band"
      title="Band Theory — insulator, semiconductor, doping and the LED"
      chapter="Ch.21"
      macro="Silicon is a dull grey rock that conducts almost nothing; dope it with a pinch of phosphorus and it becomes the switch that runs a civilisation. Bias a junction and it emits pure coloured light."
      symbolic="conductors: bands overlap · semiconductors: E_g ≈ 0.5–3 eV · insulators: E_g > 4 eV · n = n₀e^(−E_g/2kT) · λ(nm) = 1240/E_g(eV)"
      micro="Electrons can only conduct if an empty state sits just above them. In Si the gap is 1.12 eV — small enough for heat to promote a few carriers, large enough that pure Si is a poor conductor."
      goalNames={["Set a semiconductor-scale gap", "Dope the crystal", "Light the LED"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Real values: Si 1.12 eV (near-IR), GaAs 1.42 eV (870 nm), GaP 2.26 eV (green), diamond 5.5 eV (insulator). Blue LEDs needed GaN at 3.4 eV — a Nobel Prize."
      controls={
        <>
          <Slider label="Band gap E_g" value={gap} min={0.2} max={6} step={0.01} unit="eV" digits={2} onChange={setGap} />
          <Slider label="Temperature" value={tempK} min={100} max={900} step={5} unit="K" digits={0} onChange={setTempK} accent="#ff8a4c" />
          <Slider label="Forward bias" value={voltage} min={0} max={3} step={0.01} unit="V" digits={2} onChange={setVoltage} accent="#b6f24c" />
          <div className="flex flex-wrap gap-1">
            {(["none", "n", "p"] as const).map((d) => (
              <Btn key={d} tone={doping === d ? "spark" : "ghost"} active={doping === d} onClick={() => setDoping(d)}>
                {d === "none" ? "intrinsic" : d === "n" ? "n-type (P donor)" : "p-type (B acceptor)"}
              </Btn>
            ))}
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Emission λ" value={`${lam.toFixed(0)} nm`} tone={wavelengthToRgb(lam)} />
          <Readout label="Carrier factor" value={thermal.toExponential(2)} tone="#8ce8ff" />
          <Readout label="Class" value={gap > 4 ? "insulator" : gap > 0.4 ? "semiconductor" : "conductor/semimetal"} tone="#ffcf5c" />
          <Readout label="Junction" value={forward ? "forward biased" : "off"} tone={forward ? "#b6f24c" : "#ff4d6d"} />
        </>
      }
    />
  );
}

/* ══════════════════ BIOMOLECULE LAB (Ch.24–25) ══════════════════════════ */

const BASES = [
  { b: "A", pair: "T", color: "#b6f24c", bonds: 2 },
  { b: "T", pair: "A", color: "#ff8a4c", bonds: 2 },
  { b: "G", pair: "C", color: "#37cdf2", bonds: 3 },
  { b: "C", pair: "G", color: "#ff6b5a", bonds: 3 },
];

export function MacroSim({ onGoal, preset }: SimProps) {
  const variant = (preset?.variant as "polymer" | "fold" | "dna") ?? "dna";
  const [monomers, setMonomers] = useState(14);
  const [tempC, setTempC] = useState(37);
  const [sequence, setSequence] = useState("ATGCCTAAGT");
  const [cursor, setCursor] = useState(0);
  const [matched, setMatched] = useState(0);
  const goals = useGoals("macro", onGoal);

  const chainLen = useRef(0);
  const foldState = useRef<{ helix: number }>({ helix: 0 });

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");

      if (variant === "polymer") {
        const y = h / 2;
        chainLen.current += (monomers - chainLen.current) * Math.min(1, dt * 2);
        const n = Math.round(chainLen.current);
        text(ctx, "ADDITION polymerisation: the π bond of the monomer opens and zips the chain", 20, 26, 11, "#8ce8ff", "left", 700);
        for (let i = 0; i < n; i++) {
          const x = 30 + i * Math.min(34, (w - 60) / Math.max(n, 1));
          atom(ctx, x, y + Math.sin(i * 0.8 + t) * 6, 9, i % 2 ? "#3ddbd9" : "#3ddbd9", "C", 0.5);
          atom(ctx, x - 5, y - 20 + Math.sin(i * 0.8 + t) * 6, 4.6, "#e8eef7", "H", 0.3);
          atom(ctx, x + 5, y + 20 + Math.sin(i * 0.8 + t) * 6, 4.6, "#e8eef7", "H", 0.3);
          if (i > 0) {
            ctx.strokeStyle = "rgba(255,255,255,0.5)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(30 + (i - 1) * Math.min(34, (w - 60) / Math.max(n, 1)), y + Math.sin((i - 1) * 0.8 + t) * 6);
            ctx.lineTo(x, y + Math.sin(i * 0.8 + t) * 6);
            ctx.stroke();
          }
          if (i === n - 1) {
            ctx.strokeStyle = `rgba(182,242,76,${0.4 + 0.4 * Math.sin(t * 8)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, 16, 0, Math.PI * 2);
            ctx.stroke();
            text(ctx, "growing radical end", x, y - 26, 9, "#b6f24c", "center");
          }
        }
        text(ctx, `n = ${n} monomer units → polyethylene (–CH₂–CH₂–)ₙ`, 20, h - 26, 12, "#ffcf5c", "left", 700);
        text(ctx, "thermoplastic: chains slide when heated · thermoset: cross-linked, never melts", 20, h - 8, 10, "#b9a077");
        if (n >= monomers - 1) goals.fire(SIM_GOALS.macro[0]);
      }

      if (variant === "fold") {
        const cx = w / 2, cy = h / 2;
        const helix = Math.max(0, Math.min(1, (60 - Math.abs(tempC - 37)) / 40));
        foldState.current.helix = helix;
        text(ctx, "PROTEIN FOLDING — hydrogen bonds & the hydrophobic core hold the α-helix", 20, 26, 11, "#8ce8ff", "left", 700);
        const N = 26;
        for (let i = 0; i < N; i++) {
          const u = i / N;
          const ang = u * Math.PI * 6;
          const rr = 34 * helix + 6;
          const x = cx - 150 + u * 300 + Math.cos(ang) * rr * (1 - helix) * 0.5;
          const y = cy + Math.sin(ang) * rr * helix + (1 - helix) * Math.sin(u * 12 + t) * 40;
          const hydrophobic = i % 3 === 0;
          atom(ctx, x, y, 8, hydrophobic ? "#ffc93c" : "#4d8dff", undefined, 0.6);
          if (helix > 0.5 && i > 0 && i % 4 === 0) {
            dashed(ctx, true);
            ctx.strokeStyle = "rgba(255,255,255,0.25)";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(cx - 150 + ((i - 4) / N) * 300, cy + Math.sin(((i - 4) / N) * Math.PI * 6) * rr * helix);
            ctx.stroke();
            dashed(ctx, false);
          }
        }
        text(ctx, tempC > 70 ? `DENATURED at ${tempC.toFixed(0)} °C — H-bonds broken, chain unravels` : tempC < 10 ? `frozen at ${tempC.toFixed(0)} °C — rigid, no dynamics` : `native fold at ${tempC.toFixed(0)} °C · helix integrity ${(helix * 100).toFixed(0)} %`, cx, h - 26, 12, helix > 0.7 ? "#b6f24c" : "#ff4d6d", "center", 700);
        text(ctx, "1° = sequence · 2° = α-helix/β-sheet · 3° = folding · 4° = subunit assembly", cx, h - 8, 10, "#b9a077", "center");
        if (helix > 0.8) goals.fire(SIM_GOALS.macro[1]);
      }

      if (variant === "dna") {
        const cx = w / 2;
        text(ctx, "DNA DOUBLE HELIX — A·T (2 H-bonds) and G·C (3 H-bonds) only", 20, 26, 11, "#8ce8ff", "left", 700);
        const N = sequence.length;
        for (let i = 0; i < N; i++) {
          const u = i / N;
          const y = 46 + u * (h - 110);
          const twist = u * Math.PI * 3 + t * 0.6;
          const x1 = cx + Math.cos(twist) * 70;
          const x2 = cx - Math.cos(twist) * 70;
          const base = BASES.find((b) => b.b === sequence[i]) ?? BASES[0];
          const partner = BASES.find((b) => b.b === base.pair) ?? BASES[1];
          const paired = i < matched;
          ctx.strokeStyle = paired ? `rgba(255,255,255,${0.35 + 0.2 * Math.sin(t * 4 + i)})` : "rgba(255,255,255,0.12)";
          ctx.lineWidth = paired ? 3 : 1.6;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();
          atom(ctx, x1, y, 11, base.color, base.b, 0.7);
          if (paired) atom(ctx, x2, y, 11, partner.color, partner.b, 0.7);
          else {
            ctx.strokeStyle = "rgba(255,77,109,0.5)";
            dashed(ctx, true);
            ctx.strokeRect(x2 - 12, y - 12, 24, 24);
            dashed(ctx, false);
            text(ctx, "?", x2, y + 4, 12, "#ff4d6d", "center", 700);
          }
          if (i === matched) {
            ctx.strokeStyle = `rgba(182,242,76,${0.5 + 0.4 * Math.sin(t * 8)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x2, y, 17, 0, Math.PI * 2);
            ctx.stroke();
          }
          // sugar-phosphate backbone
          ctx.strokeStyle = "rgba(140,232,255,0.35)";
          ctx.lineWidth = 3;
          if (i > 0) {
            const pu = (i - 1) / N;
            const py = 46 + pu * (h - 110);
            const pTwist = pu * Math.PI * 3 + t * 0.6;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(pTwist) * 70, py);
            ctx.lineTo(x1, y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx - Math.cos(pTwist) * 70, py);
            ctx.lineTo(x2, y);
            ctx.stroke();
          }
        }
        text(ctx, `template 5′-${sequence}-3′ · replicate to finish the vault`, 20, h - 26, 11, "#ffcf5c", "left", 700);
        if (matched >= N) goals.fire(SIM_GOALS.macro[2]);
      }
      void dt;
    },
    [variant, monomers, tempC, sequence, matched, goals],
  );

  const loop = useCanvasLoop(draw, () => {
    chainLen.current = 0;
    setMatched(0);
    setCursor(0);
  });

  const guessBase = useCallback(
    (b: string) => {
      const need = BASES.find((x) => x.b === sequence[cursor])?.pair;
      if (b === need) {
        setMatched((m) => m + 1);
        setCursor((c) => c + 1);
        audio.play("glass");
      } else audio.play("fail");
    },
    [cursor, sequence],
  );

  return (
    <SimShell
      sim="macro"
      title={variant === "polymer" ? "Polymerisation Zipper — addition chain growth" : variant === "fold" ? "Protein Folding & Denaturation" : "DNA Base-Pair Matching — the final vault"}
      chapter={variant === "polymer" ? "Ch.25" : variant === "fold" ? "Ch.25" : "Ch.25"}
      macro={variant === "polymer" ? "A thin, smelly liquid (ethylene under pressure) turns into a tough, waxy solid that can be moulded into anything." : variant === "fold" ? "An egg white turns from clear and runny to white and solid: heat has denatured the proteins." : "A cheek swab, a gel, and a pattern of bars that identifies one person out of seven billion."}
      symbolic={variant === "polymer" ? "n CH₂=CH₂ → (–CH₂–CH₂–)ₙ · addition (no small molecule lost) vs condensation (loses H₂O)" : variant === "fold" ? "ΔG_fold = ΔH − TΔS < 0 · H-bonds ≈ 20 kJ/mol each" : "A=T (2 H-bonds) · G≡C (3 H-bonds) · strands are antiparallel 5′→3′ / 3′→5′"}
      micro={variant === "polymer" ? "The π bond breaks, one electron stays on each carbon, and the radical walks down the chain adding monomer after monomer." : variant === "fold" ? "Hydrophobic side chains hide inside, polar ones face water; a few dozen hydrogen bonds zip the helix." : "Complementary H-bond donors and line up exactly — a mismatch is energetically rejected."}
      goalNames={["Zip the chain to full length", "Hold the native fold", "Replicate the whole template"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={variant === "dna" ? "Sickle-cell anaemia is a single base swap: GAG → GTG, so glutamate 6 becomes valine in the β-chain of haemoglobin. One letter, one disease." : variant === "fold" ? "Enzymes lower Ea by binding the transition state — the same folding physics, used as a machine." : "Cross-linked rubber (vulcanisation) is a thermoset: sulfur bridges stop the chains sliding, so it never melts."}
      controls={
        <>
          {variant === "polymer" && <Slider label="Chain length n" value={monomers} min={4} max={40} step={1} digits={0} onChange={setMonomers} />}
          {variant === "fold" && <Slider label="Temperature" value={tempC} min={-10} max={110} step={1} unit="°C" digits={0} onChange={setTempC} accent="#ff8a4c" />}
          {variant === "dna" && (
            <>
              <div className="flex flex-wrap gap-1">
                {BASES.map((b) => (
                  <Btn key={b.b} tone="spark" onClick={() => guessBase(b.b)}>
                    add {b.b} (pairs with {b.pair}, {b.bonds} H-bonds)
                  </Btn>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {["ATGCCTAAGT", "GGCATTACGG", "TCGAGGCTAA"].map((s) => (
                  <Btn key={s} small tone="ghost" active={sequence === s} onClick={() => { setSequence(s); setMatched(0); setCursor(0); }}>
                    {s}
                  </Btn>
                ))}
              </div>
            </>
          )}
        </>
      }
      readouts={
        <>
          {variant === "polymer" && (
            <>
              <Readout label="Degree of polymerisation" value={String(monomers)} tone="#8ce8ff" />
              <Readout label="Type" value="addition / thermoplastic" tone="#b6f24c" />
            </>
          )}
          {variant === "fold" && (
            <>
              <Readout label="Helix integrity" value={`${(Math.max(0, Math.min(1, (60 - Math.abs(tempC - 37)) / 40)) * 100).toFixed(0)} %`} tone="#b6f24c" />
              <Readout label="State" value={tempC > 70 ? "denatured" : tempC < 10 ? "frozen" : "native"} tone={tempC > 70 ? "#ff4d6d" : "#8ce8ff"} />
            </>
          )}
          {variant === "dna" && (
            <>
              <Readout label="Matched" value={`${matched}/${sequence.length}`} tone="#b6f24c" />
              <Readout label="Next needed" value={BASES.find((b) => b.b === sequence[cursor])?.pair ?? "done"} tone="#ffcf5c" />
              <Readout label="Strand" value={`5′-${sequence}-3′`} tone="#8ce8ff" />
            </>
          )}
        </>
      }
    />
  );
}
