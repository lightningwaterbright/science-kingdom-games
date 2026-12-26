"use client";

/* ════════════════════════════════════════════════════════════════════════
   ARC I historic-discovery labs: measurement bench, cathode ray tube,
   Rutherford gold foil, Millikan oil drop.  All physics computed live.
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
import { countSigFigs } from "@/engine/sigfig";
import { audio } from "@/engine/audio";

/* ───────────────────────── 1. MEASUREMENT BENCH (Ch.1) ──────────────────── */

const MATERIALS = [
  { name: "Charcoal", rho: 0.35, color: "#4a4f5a" },
  { name: "Pine wood", rho: 0.55, color: "#b5834a" },
  { name: "Ice", rho: 0.917, color: "#a9dff5" },
  { name: "Water", rho: 1.0, color: "#37cdf2" },
  { name: "Aluminium", rho: 2.7, color: "#c6ced9" },
  { name: "Iron", rho: 7.87, color: "#e0913f" },
  { name: "Copper", rho: 8.96, color: "#d98a5a" },
  { name: "Silver", rho: 10.5, color: "#dfe6ef" },
  { name: "Gold", rho: 19.3, color: "#ffcf5c" },
  { name: "Osmium", rho: 22.6, color: "#9fb3c8" },
];

const SIGFIG_ITEMS = [
  { raw: "0.00450", sf: 3 },
  { raw: "12.50", sf: 4 },
  { raw: "3.06 × 10⁴", sf: 3 },
  { raw: "4500", sf: 2 },
  { raw: "100.0", sf: 4 },
  { raw: "0.020", sf: 2 },
  { raw: "8.314", sf: 4 },
];

export function BenchSim({ onGoal }: SimProps) {
  const [tempK, setTempK] = useState(298);
  const [mass, setMass] = useState(125);
  const [volume, setVolume] = useState(46.3);
  const [sfIndex, setSfIndex] = useState(0);
  const [sfPick, setSfPick] = useState<number | null>(null);
  const goals = useGoals("bench", onGoal);

  const rho = mass / volume;
  const celsius = tempK - 273.15;
  const fahrenheit = 1.8 * celsius + 32;
  const state = celsius <= 0 ? "ICE" : celsius >= 100 ? "STEAM" : "LIQUID WATER";
  const sfItem = SIGFIG_ITEMS[sfIndex];

  const p = useRef({ tempK: 298, rho: 2.7, bobY: 0, bobV: 0, state: "LIQUID WATER", sfIndex: 0 });
  p.current.tempK = tempK;
  p.current.rho = rho;
  p.current.state = state;
  p.current.sfIndex = sfIndex;

  const checkConvert = useCallback(() => {
    if (tempK >= 373.1 && tempK <= 380) goals.fire(SIM_GOALS.bench[1]);
    if (tempK <= 273.5 && tempK >= 270) goals.fire(SIM_GOALS.bench[1]);
  }, [tempK, goals]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h);
      grid(ctx, w, h, 36);
      const s = p.current;

      /* ── left: thermometer + phase tank (MACRO) ── */
      const tx = 34, ty = 26, th = h - 90;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(tx - 8, ty, 16, th);
      const frac = Math.max(0, Math.min(1, (s.tempK - 200) / 400));
      const colH = frac * th;
      const grad = ctx.createLinearGradient(0, ty + th, 0, ty);
      grad.addColorStop(0, "#3a7bd5");
      grad.addColorStop(0.45, "#37cdf2");
      grad.addColorStop(0.75, "#ff8a4c");
      grad.addColorStop(1, "#ff4d6d");
      ctx.fillStyle = grad;
      ctx.fillRect(tx - 6, ty + th - colH, 12, colH);
      ctx.fillStyle = "#ff6b5a";
      ctx.beginPath();
      ctx.arc(tx, ty + th + 12, 13, 0, Math.PI * 2);
      ctx.fill();
      [273.15, 373.15].forEach((mark) => {
        const y = ty + th - ((mark - 200) / 400) * th;
        dashed(ctx, true);
        ctx.strokeStyle = "rgba(255,207,92,0.55)";
        ctx.beginPath();
        ctx.moveTo(tx + 10, y);
        ctx.lineTo(tx + 52, y);
        ctx.stroke();
        dashed(ctx, false);
        text(ctx, mark === 273.15 ? "0 °C" : "100 °C", tx + 56, y + 4, 10, "#ffcf5c");
      });
      text(ctx, "MACRO · phase tank", tx - 20, ty - 10, 10, "#ff8a4c", "left", 700);

      const tankX = 130, tankY = 56, tankW = Math.min(230, w * 0.34), tankH = h - 150;
      ctx.strokeStyle = "rgba(140,232,255,0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(tankX, tankY, tankW, tankH);
      const waterTop = tankY + 14;
      const wg = ctx.createLinearGradient(0, waterTop, 0, tankY + tankH);
      wg.addColorStop(0, "rgba(55,205,242,0.28)");
      wg.addColorStop(1, "rgba(20,80,120,0.5)");
      ctx.fillStyle = wg;
      ctx.fillRect(tankX + 2, waterTop, tankW - 4, tankY + tankH - waterTop - 2);
      // surface ripples
      ctx.strokeStyle = "rgba(180,240,255,0.5)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= tankW - 4; x += 4) {
        const y = waterTop + Math.sin((x + t * 60) * 0.09) * 1.8;
        x === 0 ? ctx.moveTo(tankX + 2 + x, y) : ctx.lineTo(tankX + 2 + x, y);
      }
      ctx.stroke();

      // buoyancy physics: a = g(1 - ρfluid/ρobj) scaled
      const g = 260;
      const accel = s.rho < 1 ? g * (1 - s.rho / 1.0) * -1 : g * (1 - 1.0 / s.rho);
      s.bobV += accel * dt * 0.02;
      s.bobV *= 0.94;
      s.bobY += s.bobV;
      const submergeFrac = Math.max(0, Math.min(1, s.rho <= 1 ? s.rho : 1));
      const floatY = waterTop + submergeFrac * (tankH - 40) - 18;
      const restY = tankY + tankH - 34;
      const target = s.rho < 1.005 ? floatY : restY;
      s.bobY = s.bobY * 0.86 + target * 0.14;
      const bx = tankX + tankW / 2;
      const mat = MATERIALS.find((m) => Math.abs(m.rho - s.rho) < 0.06) ?? { color: "#c6ced9" };
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = mat.color;
      ctx.fillRect(bx - 22, s.bobY, 44, 30);
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 22, s.bobY, 44, 30);
      text(ctx, `ρ = ${s.rho.toFixed(3)} g/cm³`, bx, s.bobY - 8, 11, "#ffcf5c", "center", 700);
      arrow(ctx, bx + 34, s.bobY + 15, bx + 34, s.bobY + 15 + (s.rho > 1 ? 26 : -26), "#ff8a4c", 2);
      text(ctx, s.rho > 1 ? "mg > F_b" : "F_b > mg", bx + 40, s.bobY + 20, 10, "#ff8a4c");
      text(ctx, `phase of pure water: ${s.state}`, tankX, tankY + tankH + 20, 11, "#8ce8ff");
      text(
        ctx,
        `T = ${s.tempK.toFixed(2)} K = ${(s.tempK - 273.15).toFixed(2)} °C = ${(1.8 * (s.tempK - 273.15) + 32).toFixed(2)} °F`,
        tankX,
        tankY + tankH + 38,
        11,
        "#e8eef7",
      );
      if (Math.abs(s.rho - 1.0) < 0.02) goals.fire(SIM_GOALS.bench[0]);

      /* ── right: microscopic view of the same substance ── */
      const mx = tankX + tankW + 34, mw = Math.max(140, w - mx - 18), mh = tankH + 14;
      ctx.strokeStyle = "rgba(140,232,255,0.22)";
      ctx.strokeRect(mx, tankY - 14, mw, mh);
      text(ctx, "MICRO · particle spacing", mx + 6, tankY - 22, 10, "#37cdf2", "left", 700);
      const n = 46;
      const speed = s.state === "STEAM" ? 3.2 : s.state === "ICE" ? 0.06 : 0.9;
      for (let i = 0; i < n; i++) {
        const gx = (i % 8), gy = Math.floor(i / 8);
        let x = mx + 12 + gx * ((mw - 24) / 8);
        let y = tankY - 2 + gy * ((mh - 20) / 6);
        if (s.state === "ICE") {
          // open hexagonal lattice → ice floats
          x += (gy % 2) * 7;
          y += Math.sin(t * 2 + i) * 0.5;
        } else {
          x += Math.sin(t * speed * 3 + i * 1.7) * (speed * 9);
          y += Math.cos(t * speed * 2.6 + i * 2.3) * (speed * 8);
        }
        const col = s.state === "ICE" ? "#a9dff5" : s.state === "STEAM" ? "#ff8a4c" : "#37cdf2";
        atom(ctx, x, y, s.state === "STEAM" ? 3 : 4.4, col, undefined, 0.35);
      }
      if (s.state === "ICE")
        text(ctx, "H-bonds lock an OPEN lattice → less dense", mx + 6, tankY + mh + 12, 10, "#a9dff5");

      /* ── bottom strip: sig-fig reader ── */
      text(ctx, "SYMBOLIC · the ruler never lies about precision", 20, h - 16, 10, "#b9a077");
      void checkConvert();
    },
    [goals, checkConvert],
  );

  const loop = useCanvasLoop(draw);

  return (
    <SimShell
      sim="bench"
      title="Measurement Bench — units, density, temperature & significant figures"
      chapter="Ch.1"
      macro="A thermometer in a water tank: the block sinks or floats, ice forms at the surface, steam churns above 100 °C."
      symbolic="ρ = m/V · T(K) = T(°C) + 273.15 · T(°F) = 1.8·T(°C) + 32 · F_b = ρ_fluid·V·g"
      micro="Particle spacing collapses in the solid, jitters in the liquid, and flies apart in the gas — the SAME molecules, different kinetic energy."
      goalNames={["Neutral buoyancy (ρ = 1.00)", "Reach a phase change", "Call the sig figs"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Ice is the anomaly that saves lakes: hydrogen bonding forces an open hexagonal lattice, so ρ(ice) = 0.917 < ρ(water) = 1.00 g/cm³."
      controls={
        <>
          <Slider
            label="Temperature"
            value={tempK}
            min={200}
            max={600}
            step={0.1}
            unit="K"
            digits={2}
            onChange={setTempK}
          />
          <Slider label="Block mass" value={mass} min={5} max={900} step={0.5} unit="g" digits={1} onChange={setMass} />
          <Slider
            label="Block volume"
            value={volume}
            min={5}
            max={300}
            step={0.1}
            unit="cm³"
            digits={1}
            onChange={setVolume}
          />
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <span className="text-[10px] uppercase tracking-widest text-parchment-200/55">Sig-fig reader</span>
            <span className="eq rounded border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[13px] text-gold-400">
              {sfItem.raw}
            </span>
            {[1, 2, 3, 4, 5].map((n) => (
              <Btn
                key={n}
                small
                tone={sfPick === n ? (n === sfItem.sf ? "acid" : "ember") : "ghost"}
                onClick={() => {
                  setSfPick(n);
                  audio.play(n === sfItem.sf ? "success" : "fail");
                  if (n === sfItem.sf) goals.fire(SIM_GOALS.bench[2]);
                }}
              >
                {n} s.f.
              </Btn>
            ))}
            <Btn
              small
              tone="spark"
              onClick={() => {
                setSfIndex((sfIndex + 1) % SIGFIG_ITEMS.length);
                setSfPick(null);
              }}
            >
              Next reading ↻
            </Btn>
            <span className="text-[11px] text-parchment-200/70">
              engine count = {countSigFigs(sfItem.raw.replace("× 10⁴", "e4"))} s.f.
            </span>
          </div>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {MATERIALS.map((m) => (
              <Btn
                key={m.name}
                small
                tone="ghost"
                active={Math.abs(m.rho - rho) < 0.06}
                onClick={() => {
                  setMass(Number((m.rho * volume).toFixed(1)));
                }}
              >
                {m.name} {m.rho}
              </Btn>
            ))}
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Density" value={`${rho.toFixed(4)} g/cm³`} tone="#ffcf5c" />
          <Readout label="Celsius" value={`${celsius.toFixed(2)} °C`} tone="#8ce8ff" />
          <Readout label="Fahrenheit" value={`${fahrenheit.toFixed(2)} °F`} tone="#ff8a4c" />
          <Readout label="Phase" value={state} tone={state === "ICE" ? "#a9dff5" : state === "STEAM" ? "#ff6b5a" : "#37cdf2"} />
        </>
      }
    />
  );
}

/* ───────────────────────── 2. CATHODE RAY TUBE (Ch.2 · Thomson) ─────────── */

const E_CHARGE = 1.602e-19;
const E_MASS = 9.109e-31;

export function CrtSim({ onGoal }: SimProps) {
  const [anodeV, setAnodeV] = useState(2000);
  const [plateV, setPlateV] = useState(60);
  const [bField, setBField] = useState(0); // mT, into page = positive
  const [polarity, setPolarity] = useState(1);
  const goals = useGoals("crt", onGoal);

  const geom = { L: 0.04, d: 0.012, D: 0.16 }; // m: plate length, gap, drift to screen
  const v = Math.sqrt((2 * E_CHARGE * anodeV) / E_MASS); // m/s
  const E = (polarity * plateV) / geom.d; // V/m
  const defl = (plateV * geom.L * (geom.L / 2 + geom.D)) / (2 * geom.d * anodeV) * polarity; // m
  const deflMm = defl * 1000;
  const rMag = bField > 0 ? v / ((E_CHARGE / E_MASS) * bField * 1e-3) : Infinity; // m
  const magDeflMm = bField > 0 ? ((geom.L * (geom.L / 2 + geom.D)) / rMag) * 1000 : 0;
  const netDefl = deflMm - magDeflMm * polarity; // B bends opposite to E for the tuned sign
  const balanced = Math.abs(netDefl) < 0.35 && bField > 0 && plateV > 5;
  const eOverM = bField > 0 && balanced ? E / (Math.pow(bField * 1e-3, 2) * rMag) : E_CHARGE / E_MASS;

  const p = useRef({ net: 0, v: 0, balanced: false });
  p.current.net = netDefl;
  p.current.v = v;
  p.current.balanced = balanced;

  const trail = useRef<{ x: number; y: number }[]>([]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070c");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const cx = 26, cy = h / 2;
      const screenX = w - 40;
      const plateX1 = cx + (w - 140) * 0.42;
      const plateX2 = plateX1 + (w - 140) * 0.16;
      const gapPx = 46;

      // glass envelope
      ctx.strokeStyle = "rgba(180,230,255,0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26);
      ctx.lineTo(plateX1, cy - 26);
      ctx.lineTo(screenX, cy - h * 0.34);
      ctx.lineTo(screenX, cy + h * 0.34);
      ctx.lineTo(plateX1, cy + 26);
      ctx.lineTo(cx, cy + 26);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "rgba(55,205,242,0.03)";
      ctx.fill();

      // cathode + anode
      ctx.fillStyle = "#b8c4d9";
      ctx.fillRect(cx - 4, cy - 14, 8, 28);
      text(ctx, "cathode (−)", cx - 6, cy + 30, 9, "#8ce8ff");
      ctx.fillStyle = "#ffcf5c";
      ctx.fillRect(cx + 34, cy - 20, 6, 40);
      ctx.fillStyle = "rgba(255,207,92,0.14)";
      ctx.beginPath();
      ctx.arc(cx + 37, cy, 26, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `anode +${anodeV.toFixed(0)} V`, cx + 46, cy - 26, 9, "#ffcf5c");

      // plates
      const plateCol = polarity > 0 ? ["#ff6b5a", "#4d8dff"] : ["#4d8dff", "#ff6b5a"];
      ctx.fillStyle = plateCol[0];
      ctx.fillRect(plateX1, cy - gapPx / 2 - 8, plateX2 - plateX1, 8);
      ctx.fillStyle = plateCol[1];
      ctx.fillRect(plateX1, cy + gapPx / 2, plateX2 - plateX1, 8);
      text(ctx, "E-field plates", plateX1, cy - gapPx / 2 - 14, 9, "#ff8a4c");
      if (E !== 0) {
        for (let i = 0; i < 5; i++) {
          const x = plateX1 + 8 + i * ((plateX2 - plateX1 - 16) / 4);
          arrow(ctx, x, cy - gapPx / 2 + 4, x, cy + gapPx / 2 - 4, "rgba(255,138,76,0.5)", 1.2);
        }
      }
      if (bField > 0) {
        for (let i = 0; i < 9; i++) {
          const x = plateX1 + 6 + ((i * 37) % (screenX - plateX1 - 20));
          const y = cy + Math.sin(i * 2.1) * (h * 0.22);
          ctx.strokeStyle = "rgba(125,255,138,0.6)";
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x - 2.5, y - 2.5);
          ctx.lineTo(x + 2.5, y + 2.5);
          ctx.moveTo(x + 2.5, y - 2.5);
          ctx.lineTo(x - 2.5, y + 2.5);
          ctx.stroke();
        }
        text(ctx, "B ⊗ into page", screenX - 120, cy - h * 0.3, 9, "#7dff8a");
      }

      // beam path (parabola inside plates, straight after). Positive deflection = up,
      // toward the + plate, because the beam is negatively charged.
      const pxPerMm = 4;
      const yScreen = -p.current.net * pxPerMm;
      const yExit = yScreen * 0.22;
      const yAt = (x: number) => {
        if (x < plateX1) return cy;
        if (x <= plateX2) {
          const f = (x - plateX1) / (plateX2 - plateX1);
          return cy + yExit * f * f;
        }
        return cy + yExit + (yScreen - yExit) * ((x - plateX2) / (screenX - plateX2));
      };
      ctx.strokeStyle = "#8ce8ff";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#37cdf2";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let x = cx + 40; x <= screenX; x += 3) {
        const y = Math.max(14, Math.min(h - 14, yAt(x)));
        x === cx + 40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // travelling electron packets
      for (let k = 0; k < 6; k++) {
        const prog = ((t * 0.55 + k / 6) % 1);
        const x = cx + 40 + prog * (screenX - cx - 40);
        const y = Math.max(14, Math.min(h - 14, yAt(x)));
        atom(ctx, x, y, 3.6, "#8ce8ff", undefined, 1.2);
        trail.current.push({ x, y });
      }
      if (trail.current.length > 90) trail.current.splice(0, trail.current.length - 90);

      // phosphor screen
      ctx.fillStyle = "rgba(182,242,76,0.12)";
      ctx.fillRect(screenX, cy - h * 0.34, 10, h * 0.68);
      const hitY = Math.max(14, Math.min(h - 14, yAt(screenX)));
      ctx.fillStyle = "#b6f24c";
      ctx.shadowColor = "#b6f24c";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(screenX + 5, hitY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      text(ctx, "fluorescent screen", screenX - 6, cy + h * 0.34 + 14, 9, "#b6f24c", "right");

      text(ctx, `deflection = ${netDefl.toFixed(2)} mm`, 20, h - 14, 11, "#ffcf5c");
      text(ctx, `v = ${(v / 1e6).toFixed(3)} × 10⁶ m/s`, 200, h - 14, 11, "#8ce8ff");

      if (Math.abs(netDefl) > 12) goals.fire(SIM_GOALS.crt[0]);
      if (balanced) goals.fire(SIM_GOALS.crt[1]);
      if (polarity < 0 && plateV > 5) goals.fire(SIM_GOALS.crt[2]);
    },
    [goals, anodeV, plateV, bField, polarity, netDefl, v, balanced, E],
  );

  const loop = useCanvasLoop(draw);

  return (
    <SimShell
      sim="crt"
      title="Cathode Ray Tube — Thomson's velocity selector & e/m"
      chapter="Ch.2"
      macro="A faint blue-green streak crosses a vacuum tube and paints a glowing dot on the phosphor screen; the dot jumps when you energise the plates."
      symbolic="v = √(2eV/m) · electric deflection y = V_p·L·(L/2 + D)/(2·d·V₀) · velocity selector qE = qvB ⇒ v = E/B · e/m = E/(B²r)"
      micro="The beam is a stream of negatively charged particles. Reverse the plates and it bends the OTHER way — proof the ray carries negative charge, not 'light'."
      goalNames={["Deflect the beam > 12 mm", "Null it with B (v = E/B)", "Reverse polarity → negative charge"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={`Measured e/m = ${(eOverM / 1e11).toFixed(3)} × 10¹¹ C/kg (true 1.759 × 10¹¹). Thomson got 10⁻³ g of glass, a magnet and this ratio — the electron's birth certificate.`}
      controls={
        <>
          <Slider label="Anode voltage V₀" value={anodeV} min={200} max={8000} step={10} unit="V" digits={0} onChange={setAnodeV} />
          <Slider label="Plate voltage V_p" value={plateV} min={0} max={200} step={0.5} unit="V" digits={1} onChange={setPlateV} accent="#ff8a4c" />
          <Slider label="Magnetic field B" value={bField} min={0} max={6} step={0.01} unit="mT" digits={2} onChange={setBField} accent="#7dff8a" />
          <div className="flex flex-wrap items-center gap-1.5">
            <Btn tone="ember" active={polarity > 0} onClick={() => setPolarity(1)}>
              top plate +
            </Btn>
            <Btn tone="spark" active={polarity < 0} onClick={() => setPolarity(-1)}>
              top plate −
            </Btn>
            <Btn tone="acid" onClick={() => { setPlateV(0); setBField(0); }}>
              zero fields
            </Btn>
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Beam speed" value={`${(v / 1e6).toFixed(3)} ×10⁶ m/s`} tone="#8ce8ff" />
          <Readout label="E field" value={`${(E / 1000).toFixed(2)} kV/m`} tone="#ff8a4c" />
          <Readout label="Deflection" value={`${netDefl.toFixed(2)} mm`} tone={Math.abs(netDefl) < 0.35 ? "#b6f24c" : "#ffcf5c"} />
          <Readout label="Radius in B" value={isFinite(rMag) ? `${(rMag * 100).toFixed(1)} cm` : "∞ (B=0)"} tone="#7dff8a" />
        </>
      }
    />
  );
}

/* ───────────────────── 3. RUTHERFORD GOLD FOIL (Ch.2) ──────────────────── */

interface Alpha {
  x: number; y: number; vx: number; vy: number; alive: boolean; hit: boolean; trail: number[][];
}

export function RutherfordSim({ onGoal }: SimProps) {
  const [model, setModel] = useState<"pudding" | "nuclear">("pudding");
  const [rate, setRate] = useState(6);
  const [speed, setSpeed] = useState(320);
  const [aimWidth, setAimWidth] = useState(70);
  const goals = useGoals("rutherford", onGoal);
  const alphas = useRef<Alpha[]>([]);
  const spawn = useRef(0);
  const stats = useRef({ fired: 0, back: 0, big: 0 });
  const modelRef = useRef(model);
  modelRef.current = model;
  const [counts, setCounts] = useState({ fired: 0, back: 0, big: 0 });
  const countsRef = useRef({ fired: 0, back: 0, big: 0 });
  const p = useRef({ speed: 320, aim: 70, rate: 6 });
  p.current.speed = speed;
  p.current.aim = aimWidth;
  p.current.rate = rate;

  const fire = useCallback(() => {
    stats.current = { fired: 0, back: 0, big: 0 };
    alphas.current = [];
    setCounts({ fired: 0, back: 0, big: 0 });
  }, []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070c");
      grid(ctx, w, h, 40, "rgba(255,207,92,0.045)");
      const foilX = w * 0.52;
      const cy = h / 2;
      const A = 24 * 320 * 320; // Coulomb strength (px³/s²): faster α approach closer

      // gold foil
      ctx.fillStyle = "rgba(255,207,92,0.12)";
      ctx.fillRect(foilX - 7, 22, 14, h - 44);
      ctx.strokeStyle = "rgba(255,207,92,0.5)";
      ctx.strokeRect(foilX - 7, 22, 14, h - 44);
      text(ctx, "Au foil (~400 atoms thick)", foilX, 16, 9, "#ffcf5c", "center");

      if (modelRef.current === "pudding") {
        // diffuse positive pudding with embedded electrons
        for (let i = 0; i < 26; i++) {
          const y = 30 + (i * (h - 60)) / 25;
          ctx.fillStyle = "rgba(255,138,76,0.16)";
          ctx.beginPath();
          ctx.arc(foilX, y, 11, 0, Math.PI * 2);
          ctx.fill();
          atom(ctx, foilX + Math.sin(t * 3 + i) * 5, y, 2.6, "#8ce8ff", undefined, 0.6);
        }
        text(ctx, "PLUM-PUDDING: + charge smeared everywhere", 14, h - 12, 10, "#ff8a4c");
      } else {
        for (let i = 0; i < 7; i++) {
          const y = 34 + (i * (h - 68)) / 6;
          atom(ctx, foilX, y, 5.5, "#ffcf5c", undefined, 1.1);
          ctx.strokeStyle = "rgba(140,232,255,0.18)";
          ctx.beginPath();
          ctx.arc(foilX, y, 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        text(ctx, "NUCLEAR: + charge in a 10⁻¹⁵ m core, mostly empty space", 14, h - 12, 10, "#b6f24c");
      }

      // source
      ctx.fillStyle = "#b8c4d9";
      ctx.fillRect(12, cy - 12, 26, 24);
      text(ctx, "α source (²⁺, 7.7 MeV)", 12, cy - 20, 9, "#8ce8ff");

      spawn.current += dt * p.current.rate;
      while (spawn.current > 1) {
        spawn.current -= 1;
        const b = (Math.random() * 2 - 1) * p.current.aim;
        alphas.current.push({
          x: 40,
          y: cy + b,
          vx: p.current.speed,
          vy: 0,
          alive: true,
          hit: false,
          trail: [],
        });
        stats.current.fired++;
      }
      if (alphas.current.length > 220) alphas.current.splice(0, alphas.current.length - 220);

      const step = Math.min(dt, 1 / 50);
      for (const a of alphas.current) {
        if (!a.alive) continue;
        if (modelRef.current === "nuclear") {
          // integrate Coulomb repulsion from every nucleus in the foil column
          for (let i = 0; i < 7; i++) {
            const ny = 34 + (i * (h - 68)) / 6;
            const dx = a.x - foilX, dy = a.y - ny;
            const r2 = dx * dx + dy * dy;
            if (r2 < 36) continue;
            const r = Math.sqrt(r2);
            const acc = A / r2;
            a.vx += (acc * dx) / r * step;
            a.vy += (acc * dy) / r * step;
          }
        } else {
          // pudding: only a whisper of deflection, mostly from the smear
          const dy = a.y - cy;
          a.vy += -dy * 0.0006 * step * 60;
        }
        a.x += a.vx * step;
        a.y += a.vy * step;
        a.trail.push([a.x, a.y]);
        if (a.trail.length > 60) a.trail.shift();
        if (a.x > w - 8 || a.y < 4 || a.y > h - 4 || a.x < 0) {
          a.alive = false;
          const ang = Math.abs(Math.atan2(a.vy, a.vx)) * (180 / Math.PI);
          if (ang > 90) { stats.current.back++; audio.play("geiger"); }
          else if (ang > 8) stats.current.big++;
        }
      }

      for (const a of alphas.current) {
        ctx.strokeStyle = a.alive ? "rgba(140,232,255,0.85)" : "rgba(140,232,255,0.28)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        a.trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.stroke();
        if (a.alive) atom(ctx, a.x, a.y, 3.2, "#8ce8ff", undefined, 1);
      }

      // detector ring with flashes
      ctx.strokeStyle = "rgba(182,242,76,0.35)";
      ctx.beginPath();
      ctx.arc(foilX, cy, Math.min(w * 0.34, h * 0.44), 0, Math.PI * 2);
      ctx.stroke();
      text(ctx, "ZnS screen flashes where an α lands", foilX, cy - Math.min(w * 0.34, h * 0.44) - 6, 9, "#b6f24c", "center");

      const s = stats.current;
      text(ctx, `fired ${s.fired}   θ>8°: ${s.big}   BACKSCATTER θ>90°: ${s.back}`, 14, 16, 11, "#ffcf5c", "left", 700);
      const last = countsRef.current;
      if (last.fired !== s.fired || last.back !== s.back || last.big !== s.big) {
        countsRef.current = { ...s };
        setCounts({ ...s });
      }
      if (modelRef.current === "pudding" && s.fired > 12) goals.fire(SIM_GOALS.rutherford[0]);
      if (modelRef.current === "nuclear" && s.fired > 4) goals.fire(SIM_GOALS.rutherford[1]);
      if (s.back >= 1) goals.fire(SIM_GOALS.rutherford[2]);
    },
    [goals],
  );

  const loop = useCanvasLoop(draw, fire);

  return (
    <SimShell
      sim="rutherford"
      title="Rutherford Gold Foil — firing α particles at two competing atoms"
      chapter="Ch.2"
      macro="A radon source spits α particles at gold foil; a zinc-sulfide screen flashes at each impact, and — impossibly — some flashes appear BEHIND the source."
      symbolic="Coulomb repulsion F = k·(2e)(79e)/r² · closest approach d = k·q₁q₂/(½mv²) · N(θ) ∝ 1/sin⁴(θ/2)"
      micro="Under the plum-pudding atom nothing ever bounces back: the positive charge is too spread out to deliver a hard impulse. Under a tiny massive nucleus, 1 in ~8000 α reverses course."
      goalNames={["Fire 12 α at pudding (no bounces)", "Switch to the nuclear atom", "Catch a backscatter θ > 90°"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Rutherford: 'It was almost as incredible as if you fired a 15-inch shell at a piece of tissue paper and it came back and hit you.' Widen the aim spread to catch rare head-on hits."
      controls={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <Btn tone="ember" active={model === "pudding"} onClick={() => setModel("pudding")}>
              Plum pudding
            </Btn>
            <Btn tone="acid" active={model === "nuclear"} onClick={() => setModel("nuclear")}>
              Nuclear model
            </Btn>
            <Btn tone="ghost" onClick={fire}>
              ⟲ clear tracks
            </Btn>
          </div>
          <Slider label="α beam speed" value={speed} min={160} max={700} step={5} unit="px/s" digits={0} onChange={setSpeed} />
          <Slider label="Impact-parameter spread" value={aimWidth} min={6} max={150} step={1} unit="px" digits={0} onChange={setAimWidth} accent="#ff8a4c" />
          <Slider label="Source rate" value={rate} min={1} max={24} step={1} unit="α/s" digits={0} onChange={setRate} accent="#b6f24c" />
        </>
      }
      readouts={
        <>
          <Readout label="α fired" value={String(counts.fired)} tone="#8ce8ff" />
          <Readout label="θ > 8°" value={String(counts.big)} tone="#ffcf5c" />
          <Readout label="Backscattered" value={String(counts.back)} tone={counts.back > 0 ? "#b6f24c" : "#ff4d6d"} />
          <Readout label="Model" value={model === "nuclear" ? "nucleus" : "pudding"} tone="#ff8a4c" />
        </>
      }
    />
  );
}

/* ───────────────────── 4. MILLIKAN OIL DROP (Ch.2) ─────────────────────── */

const ETA_AIR = 1.84e-5; // Pa·s
const RHO_OIL = 981; // kg/m³
const PLATE_GAP = 5e-3; // m
const G = 9.81;

export function MillikanSim({ onGoal }: SimProps) {
  const [voltage, setVoltage] = useState(300);
  const [radiusUm, setRadiusUm] = useState(0.9);
  const [nCharge, setNCharge] = useState(3);
  const [polarity, setPolarity] = useState(1);
  const [timeScale, setTimeScale] = useState(20);
  const goals = useGoals("millikan", onGoal);

  const r = radiusUm * 1e-6;
  const m = (4 / 3) * Math.PI * r ** 3 * RHO_OIL;
  const buoy = (4 / 3) * Math.PI * r ** 3 * 1.2 * G;
  const weight = m * G;
  const q = nCharge * E_CHARGE;
  const E = (polarity * voltage) / PLATE_GAP;
  const fE = q * E;
  const netF = fE - weight + buoy; // positive = upward
  const vTerm = netF / (6 * Math.PI * ETA_AIR * r); // m/s (signed)
  const vFall = (weight - buoy) / (6 * Math.PI * ETA_AIR * r);
  const balanced = Math.abs(vTerm) < 1.2e-6;
  const qMeasured = balanced ? ((weight - buoy) / (voltage / PLATE_GAP)) : q;

  const p = useRef({ y: 0, v: 0, balanced: false, nCharge: 3 });
  p.current.balanced = balanced;
  p.current.nCharge = nCharge;
  const measured = useRef<number[]>([]);
  const [log, setLog] = useState<string[]>([]);

  const newDrop = useCallback(() => {
    const n = 1 + Math.floor(Math.random() * 6);
    // pick a radius whose balance voltage is reachable on the 0–900 V dial
    const volts = 180 + Math.random() * 600;
    const rBal = Math.cbrt((volts * n * E_CHARGE) / (PLATE_GAP * (4 / 3) * Math.PI * (RHO_OIL - 1.2) * G));
    setNCharge(n);
    setRadiusUm(Number(Math.max(0.4, Math.min(1.8, rBal * 1e6)).toFixed(2)));
    p.current.y = 0;
    p.current.v = 0;
    audio.play("drop");
  }, []);

  const record = useCallback(() => {
    if (!balanced) {
      audio.play("fail");
      return;
    }
    measured.current.push(qMeasured);
    setLog((l) => [...l.slice(-4), `q = ${(qMeasured / E_CHARGE).toFixed(2)} e`]);
    goals.fire(SIM_GOALS.millikan[0]);
    if (Math.abs(qMeasured / E_CHARGE - p.current.nCharge) < 0.03) goals.fire(SIM_GOALS.millikan[2]);
    if (measured.current.length >= 2) {
      const ratios = measured.current.map((x) => x / E_CHARGE);
      const minR = Math.min(...ratios);
      if (ratios.every((x) => Math.abs(x / minR - Math.round(x / minR)) < 0.08)) goals.fire(SIM_GOALS.millikan[1]);
    }
    audio.play("success");
  }, [balanced, qMeasured, goals]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#06080e");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const chamberH = h - 90, chamberY = 40;
      ctx.strokeStyle = "rgba(180,230,255,0.3)";
      ctx.lineWidth = 2;
      ctx.strokeRect(30, chamberY, w - 60, chamberH);
      // plates
      ctx.fillStyle = polarity > 0 ? "rgba(255,107,90,0.5)" : "rgba(77,141,255,0.5)";
      ctx.fillRect(30, chamberY - 8, w - 60, 8);
      ctx.fillStyle = polarity > 0 ? "rgba(77,141,255,0.5)" : "rgba(255,107,90,0.5)";
      ctx.fillRect(30, chamberY + chamberH, w - 60, 8);
      text(ctx, polarity > 0 ? "top plate +" : "top plate −", 36, chamberY - 14, 10, "#ff8a4c");
      text(ctx, `E = ${(E / 1000).toFixed(1)} kV/m`, w - 36, chamberY - 14, 10, "#7dff8a", "right");

      // integrate the drop with Stokes drag (real units, accelerated clock)
      const s = p.current;
      // The drag relaxation time (~10 µs) is far shorter than a frame, so the drop
      // is always at terminal velocity; integrating the acceleration would diverge.
      s.v = vTerm;
      // map 5 mm chamber onto chamberH px
      if (s.y <= 1) s.y = chamberY + chamberH / 2; // new droplet: start mid-chamber
      s.y -= (s.v * dt * timeScale * chamberH) / PLATE_GAP;
      s.y = Math.max(chamberY + 8, Math.min(chamberY + chamberH - 8, s.y));
      const cx = w / 2;

      // telescope reticle
      ctx.strokeStyle = "rgba(255,207,92,0.35)";
      dashed(ctx, true);
      ctx.beginPath();
      ctx.moveTo(cx - 70, s.y);
      ctx.lineTo(cx + 70, s.y);
      ctx.stroke();
      dashed(ctx, false);

      atom(ctx, cx, s.y, Math.max(5, r * 1e6 * 6), "#ffcf5c", undefined, 1.2);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`${nCharge}e⁻`, cx, s.y + 3);

      // force vectors
      arrow(ctx, cx + 40, s.y, cx + 40, s.y + 46, "#ff6b5a", 2.4);
      text(ctx, "mg", cx + 46, s.y + 40, 10, "#ff6b5a");
      if (Math.abs(fE) > 1e-16) {
        const len = Math.min(60, (Math.abs(fE) / Math.max(weight, 1e-16)) * 46);
        arrow(ctx, cx - 40, s.y, cx - 40, s.y - (fE > 0 ? len : -len), "#7dff8a", 2.4);
        text(ctx, "qE", cx - 62, s.y - (fE > 0 ? len : -len), 10, "#7dff8a");
      }
      arrow(ctx, cx, s.y, cx + (0), s.y - Math.max(-40, Math.min(40, s.v * 2e5)), "#8ce8ff", 1.8);

      text(ctx, `v = ${(s.v * 1e3).toFixed(3)} mm/s (real units)`, 36, h - 26, 11, balanced ? "#b6f24c" : "#8ce8ff");
      text(ctx, `free-fall terminal v = ${(vFall * 1e3).toFixed(3)} mm/s → m = ${(m * 1e15).toFixed(3)} pg`, 36, h - 10, 10, "#b9a077");
      text(ctx, balanced ? "HOVERING — q = mg/E" : "", w - 36, h - 26, 12, "#b6f24c", "right", 700);
      if (balanced) goals.fire(SIM_GOALS.millikan[0]);
      // spray of background droplets for atmosphere
      for (let i = 0; i < 8; i++) {
        const yy = chamberY + ((i * 97 + t * 12) % chamberH);
        ctx.fillStyle = "rgba(200,220,255,0.16)";
        ctx.beginPath();
        ctx.arc(46 + ((i * 61) % (w - 100)), yy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      void wavelengthToRgb;
    },
    [vTerm, m, r, polarity, E, fE, weight, nCharge, balanced, vFall, timeScale, goals],
  );

  const loop = useCanvasLoop(draw, () => {
    p.current.y = 0;
    p.current.v = 0;
  });

  return (
    <SimShell
      sim="millikan"
      title="Millikan Oil Drop — balancing gravity against an electric field"
      chapter="Ch.2"
      macro="Through the microscope a single golden droplet hangs motionless in mid-air. Nudge the voltage one volt and it climbs; one volt the other way and it sinks."
      symbolic="Stokes drag F = 6πηrv · terminal fall v_f = (4/3)πr³(ρ−ρ_air)g / 6πηr · balanced qE = mg ⇒ q = mg·d/V"
      micro="Every droplet's charge is an exact multiple of 1.602 × 10⁻¹⁹ C. Charge is granular — there is no such thing as half an electron."
      goalNames={["Hover the drop (record q)", "See q = n·e quantisation", "Match q/e to the true count"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={`Millikan's value: e = 1.602 × 10⁻¹⁹ C. Your hover reading: q = ${(qMeasured / E_CHARGE).toFixed(3)} e.`}
      controls={
        <>
          <Slider label="Plate voltage" value={voltage} min={0} max={900} step={1} unit="V" digits={0} onChange={setVoltage} />
          <Slider label="Drop radius" value={radiusUm} min={0.4} max={1.8} step={0.01} unit="µm" digits={2} onChange={setRadiusUm} accent="#ffcf5c" />
          <Slider label="Clock multiplier" value={timeScale} min={5} max={120} step={5} unit="×" digits={0} onChange={setTimeScale} accent="#b6f24c" />
          <div className="flex flex-wrap items-center gap-1.5">
            <Btn tone="acid" onClick={record}>
              ⦿ Record balanced q
            </Btn>
            <Btn tone="spark" onClick={newDrop}>
              ↻ New droplet
            </Btn>
            <Btn tone="ember" active={polarity > 0} onClick={() => setPolarity(1)}>
              top +
            </Btn>
            <Btn tone="ghost" active={polarity < 0} onClick={() => setPolarity(-1)}>
              top −
            </Btn>
          </div>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {log.length === 0 && <span className="text-[11px] text-parchment-200/50">No readings yet — hover a drop, then press Record.</span>}
            {log.map((l, i) => (
              <span key={i} className="eq rounded border border-acid-400/40 bg-acid-400/10 px-1.5 py-0.5 text-[11px] text-acid-400">
                {l}
              </span>
            ))}
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Drop mass" value={`${(m * 1e15).toFixed(2)} pg`} tone="#ffcf5c" />
          <Readout label="mg (weight)" value={`${(weight * 1e15).toFixed(2)} pN`} tone="#ff6b5a" />
          <Readout label="qE (electric)" value={`${(fE * 1e15).toFixed(2)} pN`} tone="#7dff8a" />
          <Readout label="Charge" value={`${(q / E_CHARGE).toFixed(0)} e = ${(q * 1e19).toFixed(2)}×10⁻¹⁹ C`} tone="#8ce8ff" />
        </>
      }
    />
  );
}
