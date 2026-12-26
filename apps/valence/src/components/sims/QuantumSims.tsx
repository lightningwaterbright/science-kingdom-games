"use client";

/* ════════════════════════════════════════════════════════════════════════
   QUANTUM LENS labs (Ch.7–10 core): orbital laboratory (standing waves,
   emission spectra, probability clouds, Aufbau/Hund/Pauli box filler),
   bonding laboratory (potential-energy well, ΔEN tug-of-war, resonance
   delocalisation, MO interference, hybridisation & π twist) and the
   draggable 3D VSEPR repulsion bench.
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
import { fx } from "@/engine/fx";
import { fmt } from "@/engine/rng";

const R_H = 1.09678e7; // m⁻¹
const PLANCK_C = 1.986e-25; // J·m

/* ═════════════════════════ ORBITAL LABORATORY (Ch.7) ═════════════════════ */

type OrbTab = "wave" | "emission" | "cloud" | "aufbau";

const BOX_ORDER = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p"];
const BOX_CAPACITY: Record<string, number> = { "1s": 1, "2s": 1, "3s": 1, "2p": 3, "3p": 3, "4s": 1, "3d": 5, "4p": 3 };

const ELEMENTS_BY_Z = [
  ["H", 1], ["He", 2], ["Li", 3], ["Be", 4], ["B", 5], ["C", 6], ["N", 7], ["O", 8], ["F", 9],
  ["Ne", 10], ["Na", 11], ["Mg", 12], ["Al", 13], ["Si", 14], ["P", 15], ["S", 16], ["Cl", 17],
  ["Ar", 18], ["K", 19], ["Ca", 20], ["Sc", 21], ["Ti", 22], ["V", 23], ["Cr", 24], ["Mn", 25],
  ["Fe", 26], ["Co", 27], ["Ni", 28], ["Cu", 29], ["Zn", 30], ["Ga", 31], ["Ge", 32],
] as const;

/** Box geometry shared by the renderer and the tap hit-test. */
function aufbauLayout() {
  let x = 24;
  return BOX_ORDER.map((box, i) => {
    const cap = BOX_CAPACITY[box];
    const bw = cap * 30 + 14;
    if (i === 4) x = 24;
    const rect = { box, cap, x, y: i > 3 ? 156 : 60, w: bw, h: 44 };
    x += bw + 16;
    return rect;
  });
}

export function OrbitalSim({ onGoal, preset }: SimProps) {
  const [tab, setTab] = useState<OrbTab>((preset?.variant as OrbTab) ?? "wave");
  const [modeN, setModeN] = useState(2);
  const [ni, setNi] = useState(4);
  const [nf, setNf] = useState(2);
  const [orbN, setOrbN] = useState(2);
  const [orbL, setOrbL] = useState(1);
  const [orbM, setOrbM] = useState(0);
  const [zAtom, setZAtom] = useState(8);
  const [photon, setPhoton] = useState<{ lam: number; t: number } | null>(null);
  const [litLines, setLitLines] = useState<number[]>([]);
  const [boxes, setBoxes] = useState<Record<string, number[]>>(() => Object.fromEntries(BOX_ORDER.map((b) => [b, []])));
  const [spinNext, setSpinNext] = useState<1 | -1>(1);
  const goals = useGoals("orbital", onGoal);

  const lamNm = useMemo(() => {
    if (ni <= nf) return null;
    const inv = R_H * (1 / (nf * nf) - 1 / (ni * ni));
    return 1e9 / inv;
  }, [ni, nf]);
  const series = nf === 1 ? "Lyman (UV)" : nf === 2 ? "Balmer (visible)" : nf === 3 ? "Paschen (IR)" : "Brackett (IR)";
  const dE = 13.6 * (1 / (nf * nf) - 1 / (ni * ni));
  const ePhoton = ni > nf ? dE : 0;

  const emit = useCallback(() => {
    if (!lamNm) return;
    setPhoton({ lam: lamNm, t: 0 });
    setLitLines((l) => (l.includes(lamNm) ? l : [...l, lamNm]));
    audio.play("zap");
    goals.fire(SIM_GOALS.orbital[0]);
  }, [lamNm, goals]);

  const placeElectron = useCallback(
    (box: string) => {
      const cur = boxes[box] ?? [];
      if (cur.length >= BOX_CAPACITY[box] * 2) {
        audio.play("fail");
        return;
      }
      // Tap targets are subshells: fill the next free orbital (Hund), then pair.
      const cap = BOX_CAPACITY[box];
      const ups = cur.filter((v) => v > 0).length;
      const downs = cur.filter((v) => v < 0).length;
      const same = spinNext > 0 ? ups : downs;
      if (same >= cap) {
        // every orbital already holds this spin → PAULI VIOLATION
        audio.play("fail");
        fx.critical();
        goals.fire(SIM_GOALS.orbital[2]);
        return;
      }
      audio.play("click");
      setBoxes({ ...boxes, [box]: [...cur, spinNext] });
    },
    [boxes, spinNext, goals],
  );

  const fillAufbau = useCallback(() => {
    let left = zAtom;
    const next: Record<string, number[]> = Object.fromEntries(BOX_ORDER.map((b) => [b, [] as number[]]));
    for (const box of BOX_ORDER) {
      const cap = BOX_CAPACITY[box];
      const n = Math.min(left, cap * 2);
      next[box] = Array.from({ length: n }, (_, i) => (i < cap ? 1 : -1));
      left -= n;
      if (left <= 0) break;
    }
    // the two textbook anomalies: a half-filled / filled 3d beats a full 4s
    if (zAtom === 24 || zAtom === 29) {
      next["4s"] = [1];
      next["3d"] = [...next["3d"], zAtom === 24 ? 1 : -1];
    }
    setBoxes(next);
    audio.play("success");
  }, [zAtom]);

  const p = useRef({ photon: 0, modeN: 2, orbL: 1, orbM: 0, orbN: 2 });
  p.current.modeN = modeN;
  p.current.orbL = orbL;
  p.current.orbM = orbM;
  p.current.orbN = orbN;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");

      if (tab === "wave") {
        /* de Broglie standing wave wrapped on the orbit */
        const cx = w * 0.3, cy = h / 2, R = Math.min(w * 0.2, h * 0.36);
        const nq = modeN;
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
        const integer = Math.abs(nq - Math.round(nq)) < 0.02;
        const nodes = integer ? Math.round(nq) : nq;
        ctx.strokeStyle = integer ? "#8ce8ff" : "#ff4d6d";
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = integer ? 14 : 4;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.02) {
          const amp = 22 * Math.sin(nodes * (a - t * 1.4));
          const decay = integer ? 1 : Math.exp(-Math.abs(a - Math.PI * 2) * 1.2) * 0.6 + 0.4;
          const rr = R + amp * decay;
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
          a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        atom(ctx, cx, cy, 7, "#ffcf5c", "p⁺", 1);
        for (let k = 0; k < Math.max(1, Math.round(nodes)); k++) {
          const a = (k / Math.max(1, nodes)) * Math.PI * 2 + t * 0.6;
          atom(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4.4, "#8ce8ff", undefined, 1.2);
        }
        text(ctx, integer ? `2πr = ${Math.round(nodes)}·λ  → CONSTRUCTIVE, allowed orbit` : "wave does not meet itself → DESTRUCTIVE, forbidden orbit", cx, cy + R + 40, 11, integer ? "#b6f24c" : "#ff4d6d", "center", 700);
        text(ctx, `E = −13.6/n² = ${(integer ? -13.6 / (Math.round(nodes) ** 2) : NaN).toFixed(2)} eV   r = n²·52.9 pm = ${integer ? Math.round(nodes) ** 2 * 52.9 : NaN} pm`, cx, cy + R + 58, 11, "#8ce8ff", "center");

        /* 1D string analogue */
        const sx = w * 0.56, sy = h / 2, sw = w - sx - 20;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.strokeRect(sx, sy - 70, sw, 140);
        ctx.strokeStyle = "#b6f24c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= sw; x += 2) {
          const y = sy + 52 * Math.sin((nodes * Math.PI * x) / sw) * Math.cos(t * 3);
          x === 0 ? ctx.moveTo(sx + x, y) : ctx.lineTo(sx + x, y);
        }
        ctx.stroke();
        text(ctx, `n = ${nodes.toFixed(2)} half-wavelengths in the box`, sx, sy - 84, 11, "#ffcf5c", "left", 700);
        text(ctx, "ψ must be continuous & single-valued: only whole numbers of half-waves survive.", sx, sy + 96, 10, "#b9a077");
      }

      if (tab === "emission") {
        /* Bohr ladder */
        const lx = 30, lw = w * 0.4, lyTop = 24, lyBot = h - 66;
        for (let n = 1; n <= 6; n++) {
          const e = -13.6 / (n * n);
          const y = lyBot - ((e + 13.6) / 13.6) * (lyBot - lyTop) * 0.92 - 6;
          ctx.strokeStyle = n === ni ? "#8ce8ff" : n === nf ? "#ff8a4c" : "rgba(255,255,255,0.28)";
          ctx.lineWidth = n === ni || n === nf ? 2.6 : 1.4;
          ctx.beginPath();
          ctx.moveTo(lx, y);
          ctx.lineTo(lx + lw, y);
          ctx.stroke();
          text(ctx, `n=${n}  ${e.toFixed(2)} eV`, lx + lw + 8, y + 4, 10, "#b9a077");
        }
        if (ni > nf) {
          const y1 = lyBot - ((-13.6 / (ni * ni) + 13.6) / 13.6) * (lyBot - lyTop) * 0.92 - 6;
          const y2 = lyBot - ((-13.6 / (nf * nf) + 13.6) / 13.6) * (lyBot - lyTop) * 0.92 - 6;
          const col = lamNm ? wavelengthToRgb(lamNm) : "#ffffff";
          arrow(ctx, lx + lw * 0.4, y1, lx + lw * 0.4, y2, col, 3);
          text(ctx, `ΔE = ${ePhoton.toFixed(2)} eV`, lx + lw * 0.4 + 10, (y1 + y2) / 2, 11, col, "left", 700);
          // travelling photon
          if (photon) {
            const prog = (t * 0.7) % 1;
            const x = lx + lw * 0.4 + prog * (w - lx - lw * 0.4 - 30);
            const y = y2 - prog * 20;
            ctx.save();
            ctx.strokeStyle = col;
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let k = 0; k < 26; k++) {
              const px = x - k * 2;
              const py = y + Math.sin(k * 0.9 - t * 22) * 6 * (1 - k / 30);
              k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        text(ctx, `1/λ = R_H(1/n_f² − 1/n_i²) → λ = ${lamNm ? lamNm.toFixed(1) + " nm" : "absorption (n_i < n_f)"}`, lx, h - 44, 11, "#ffcf5c", "left", 700);
        text(ctx, series, lx, h - 26, 10, "#8ce8ff");

        /* spectrum strip */
        const spx = w * 0.48, spy = 40, spw = w - spx - 20, sph = 46;
        const g = ctx.createLinearGradient(spx, 0, spx + spw, 0);
        for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, wavelengthToRgb(380 + (i / 10) * 400));
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.32;
        ctx.fillRect(spx, spy, spw, sph);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.25)";
        ctx.strokeRect(spx, spy, spw, sph);
        text(ctx, "380 nm", spx, spy - 6, 9, "#b9a077");
        text(ctx, "780 nm", spx + spw, spy - 6, 9, "#b9a077", "right");
        litLines.forEach((l) => {
          if (l < 380 || l > 780) return;
          const x = spx + ((l - 380) / 400) * spw;
          ctx.fillStyle = wavelengthToRgb(l);
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 12;
          ctx.fillRect(x - 2, spy + 2, 4, sph - 4);
          ctx.shadowBlur = 0;
          text(ctx, `${l.toFixed(0)}`, x, spy + sph + 14, 9, "#f7efe0", "center");
        });
        text(ctx, "hydrogen emission lines you have fired", spx, spy + sph + 34, 10, "#b9a077");
        const balmer = [656.3, 486.1, 434.0, 410.2];
        balmer.forEach((b, i) => {
          const x = spx + ((b - 380) / 400) * spw;
          dashed(ctx, true);
          ctx.strokeStyle = "rgba(255,255,255,0.2)";
          ctx.beginPath();
          ctx.moveTo(x, spy + sph + 40);
          ctx.lineTo(x, spy + sph + 52);
          ctx.stroke();
          dashed(ctx, false);
          text(ctx, `3→2 4→2 5→2 6→2`.split(" ")[i], x, spy + sph + 64, 8, "#b9a077", "center");
        });
      }

      if (tab === "cloud") {
        /* probability density |ψ|² sampling for hydrogen-like orbitals */
        const cx = w / 2, cy = h / 2;
        const n = orbN, l = Math.min(orbL, n - 1), m = Math.min(Math.abs(orbM), l);
        const scale = 26 / n;
        ctx.save();
        for (let i = 0; i < 900; i++) {
          // rejection sampling in a sphere
          const rr = Math.pow(Math.random(), 0.5) * 9 * n;
          const th = Math.acos(2 * Math.random() - 1);
          const ph = Math.random() * Math.PI * 2;
          const x = rr * Math.sin(th) * Math.cos(ph);
          const y = rr * Math.sin(th) * Math.sin(ph);
          const z = rr * Math.cos(th);
          // angular weight
          let angW = 1;
          if (l === 1) angW = m === 0 ? Math.pow(Math.cos(th), 2) : Math.pow(Math.sin(th), 2);
          else if (l === 2) angW = m === 0 ? Math.pow(3 * Math.cos(th) ** 2 - 1, 2) : m === 1 ? Math.pow(Math.sin(th) * Math.cos(th), 2) : Math.pow(Math.sin(th), 4);
          else if (l === 3) angW = Math.pow(Math.sin(th), 3) * (m === 0 ? Math.pow(Math.cos(th), 2) : 1);
          const radial = Math.pow(rr, 2 * l) * Math.exp((-2 * rr) / n) * Math.pow(1 + rr / 8, 2 * (n - l - 1));
          if (Math.random() > Math.min(1, angW * radial * 2.2)) continue;
          const px = cx + x * scale * (1 + 0.25 * Math.sin(t * 0.5));
          const py = cy + y * scale * 0.9 + z * scale * 0.35;
          const depth = 0.55 + 0.45 * (z / (9 * n) + 0.5);
          ctx.fillStyle = l === 0 ? `rgba(140,232,255,${0.5 * depth})` : m === 0 ? `rgba(255,138,76,${0.5 * depth})` : `rgba(182,242,76,${0.5 * depth})`;
          ctx.fillRect(px, py, 1.7, 1.7);
        }
        ctx.restore();
        atom(ctx, cx, cy, 5, "#ffcf5c", undefined, 1.2);
        const nodes = n - l - 1;
        text(ctx, `${n}${"spdf"[l]}  (m_l = ${orbM})   radial nodes = n−l−1 = ${nodes}`, cx, 22, 12, "#8ce8ff", "center", 700);
        text(ctx, `max of r²R² at r ≈ ${((n * n * (1 + 0.5 * l)) * 52.9 / (1 + l * 0.5)).toFixed(0)} pm — the cloud is a probability, not a track`, cx, h - 16, 10, "#b9a077", "center");
        if (l === 2) goals.fire(SIM_GOALS.orbital[1]);
      }

      if (tab === "aufbau") {
        text(ctx, `Z = ${zAtom} · tap a subshell to add an electron (spin ${spinNext > 0 ? "↑" : "↓"})`, 24, 30, 11, "#ffcf5c", "left", 700);
        for (const r of aufbauLayout()) {
          ctx.strokeStyle = "rgba(140,232,255,0.35)";
          ctx.lineWidth = 1.6;
          ctx.strokeRect(r.x, r.y, r.w, r.h);
          text(ctx, r.box, r.x + 4, r.y - 6, 10, "#8ce8ff");
          const cur = boxes[r.box] ?? [];
          const ups = cur.filter((v) => v > 0).length;
          const downs = cur.length - ups;
          for (let k = 0; k < r.cap; k++) {
            const bx = r.x + 12 + k * 30;
            ctx.strokeStyle = "rgba(255,255,255,0.12)";
            ctx.strokeRect(bx - 10, r.y + 4, 24, r.h - 8);
            if (k < ups) arrow(ctx, bx - 3, r.y + 36, bx - 3, r.y + 9, "#b6f24c", 2.4);
            if (k < downs) arrow(ctx, bx + 8, r.y + 9, bx + 8, r.y + 36, "#8ce8ff", 2.4);
          }
        }
        const el = ELEMENTS_BY_Z.find((e) => e[1] === zAtom);
        const filled = BOX_ORDER.filter((b) => (boxes[b] ?? []).length > 0)
          .map((b) => `${b}${superscript((boxes[b] ?? []).length)}`)
          .join(" ");
        text(ctx, `${el?.[0] ?? "?"}: ${filled}`, 24, h - 34, 12, "#f7efe0", "left", 700);
        text(ctx, "Pauli: no box holds two arrows pointing the same way. Hund: fill each degenerate box singly before pairing.", 24, h - 14, 10, "#b9a077");
      }
    },
    [tab, modeN, ni, nf, lamNm, series, ePhoton, photon, litLines, orbN, orbL, orbM, zAtom, boxes, spinNext, goals],
  );

  const loop = useCanvasLoop(
    draw,
    () => {
      setPhoton(null);
      setLitLines([]);
      setBoxes(Object.fromEntries(BOX_ORDER.map((b) => [b, []])));
    },
    tab === "aufbau"
      ? (pt) => {
          if (pt.phase !== "down") return;
          const hit = aufbauLayout().find((r) => pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y - 16 && pt.y <= r.y + r.h + 8);
          if (hit) placeElectron(hit.box);
        }
      : undefined,
  );

  return (
    <SimShell
      sim="orbital"
      title="Orbital Laboratory — standing waves, photons, clouds & the Aufbau box"
      chapter="Ch.7"
      macro="A hydrogen lamp glows pink-violet; a prism splits it into four sharp lines. Salt in a flame paints yellow. Bulk matter emits only certain colours."
      symbolic="λ = h/mv · E_n = −13.6/n² eV · 1/λ = R_H(1/n_f² − 1/n_i²) · ΔE = hc/λ · 2πr = nλ"
      micro="The electron is a standing wave pinned to the nucleus. Non-integer wavelengths self-destruct; only whole-number modes survive — that IS quantisation."
      goalNames={["Fire a photon from a jump", "Inspect a d-orbital cloud", "Trigger a Pauli clash"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Heisenberg: Δx·Δp ≥ ħ/2. The cloud tab is not a photograph of an orbit — it is |ψ|² sampled 900 times per frame."
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {(["wave", "emission", "cloud", "aufbau"] as OrbTab[]).map((tb) => (
              <Btn key={tb} small tone={tab === tb ? "spark" : "ghost"} active={tab === tb} onClick={() => setTab(tb)}>
                {tb === "wave" ? "〰 standing wave" : tb === "emission" ? "✦ emission" : tb === "cloud" ? "☁ probability cloud" : "▣ Aufbau boxes"}
              </Btn>
            ))}
          </div>
          {tab === "wave" && <Slider label="Quantum number n (non-integer = forbidden)" value={modeN} min={1} max={6} step={0.01} digits={2} onChange={setModeN} />}
          {tab === "emission" && (
            <>
              <Slider label="Initial level n_i" value={ni} min={1} max={7} step={1} digits={0} onChange={(v) => setNi(Math.round(v))} />
              <Slider label="Final level n_f" value={nf} min={1} max={6} step={1} digits={0} onChange={(v) => setNf(Math.round(v))} accent="#ff8a4c" />
              <Btn tone="acid" onClick={emit}>✦ fire photon</Btn>
            </>
          )}
          {tab === "cloud" && (
            <>
              <Slider label="n (shell)" value={orbN} min={1} max={4} step={1} digits={0} onChange={(v) => setOrbN(Math.max(1, Math.round(v)))} />
              <Slider label="l (subshell 0=s 1=p 2=d 3=f)" value={orbL} min={0} max={Math.min(3, orbN - 1)} step={1} digits={0} onChange={(v) => setOrbL(Math.round(v))} accent="#ff8a4c" />
              <Slider label="m_l" value={orbM} min={-orbL} max={orbL} step={1} digits={0} onChange={(v) => setOrbM(Math.round(v))} accent="#b6f24c" />
            </>
          )}
          {tab === "aufbau" && (
            <>
              <Slider label="Atomic number Z" value={zAtom} min={1} max={32} step={1} digits={0} onChange={(v) => setZAtom(Math.round(v))} />
              <div className="flex flex-wrap items-center gap-1.5">
                <Btn tone="spark" active={spinNext > 0} onClick={() => setSpinNext(1)}>↑ spin up</Btn>
                <Btn tone="ember" active={spinNext < 0} onClick={() => setSpinNext(-1)}>↓ spin down</Btn>
                <Btn tone="acid" onClick={fillAufbau}>⚡ Aufbau fill</Btn>
                <Btn tone="ghost" onClick={() => setBoxes(Object.fromEntries(BOX_ORDER.map((b) => [b, []])))}>clear</Btn>
              </div>
            </>
          )}
        </>
      }
      readouts={
        <>
          {tab === "emission" && (
            <>
              <Readout label="Wavelength" value={lamNm ? `${lamNm.toFixed(1)} nm` : "—"} tone={lamNm ? wavelengthToRgb(lamNm) : "#b9a077"} />
              <Readout label="ΔE" value={`${ePhoton.toFixed(3)} eV`} tone="#ffcf5c" />
              <Readout label="Series" value={series} tone="#8ce8ff" />
              <Readout label="J·m check" value={lamNm ? `${((PLANCK_C / (lamNm * 1e-19)) * 1e-19).toExponential(2)} J` : "—"} tone="#b6f24c" />
            </>
          )}
          {tab === "wave" && (
            <>
              <Readout label="Mode" value={`n = ${modeN.toFixed(2)}`} tone="#8ce8ff" />
              <Readout label="Allowed?" value={Math.abs(modeN - Math.round(modeN)) < 0.02 ? "YES" : "NO — self-cancels"} tone={Math.abs(modeN - Math.round(modeN)) < 0.02 ? "#b6f24c" : "#ff4d6d"} />
              <Readout label="Orbit radius" value={`${(Math.round(modeN) ** 2 * 52.9).toFixed(0)} pm`} tone="#ffcf5c" />
            </>
          )}
          {tab === "cloud" && (
            <>
              <Readout label="Orbital" value={`${orbN}${"spdf"[orbL]}`} tone="#8ce8ff" />
              <Readout label="Radial nodes" value={String(orbN - orbL - 1)} tone="#ffcf5c" />
              <Readout label="Angular nodes" value={String(orbL)} tone="#b6f24c" />
            </>
          )}
          {tab === "aufbau" && (
            <>
              <Readout label="Element" value={ELEMENTS_BY_Z.find((e) => e[1] === zAtom)?.[0] ?? "?"} tone="#8ce8ff" />
              <Readout label="Electrons placed" value={String(Object.values(boxes).reduce((a, b) => a + b.length, 0))} tone="#ffcf5c" />
            </>
          )}
        </>
      }
    />
  );
}

function superscript(n: number): string {
  const map: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  return String(n).split("").map((c) => map[c] ?? c).join("");
}

/* ═════════════════════════ BONDING LABORATORY (Ch.9–10) ═══════════════════ */

type BondTab = "well" | "en" | "resonance" | "mo" | "hybrid";

const MO_SPECIES = [
  { name: "H₂", electrons: 2, config: "(σ1s)²", order: 1, magnetic: "diamagnetic" },
  { name: "He₂", electrons: 4, config: "(σ1s)²(σ*1s)²", order: 0, magnetic: "does not exist" },
  { name: "He₂⁺", electrons: 3, config: "(σ1s)²(σ*1s)¹", order: 0.5, magnetic: "paramagnetic" },
  { name: "N₂", electrons: 10, config: "(σ2s)²(σ*2s)²(π2p)⁴(σ2p)²", order: 3, magnetic: "diamagnetic" },
  { name: "O₂", electrons: 12, config: "(σ2s)²(σ*2s)²(σ2p)²(π2p)⁴(π*2p)²", order: 2, magnetic: "PARAMAGNETIC (2 unpaired)" },
  { name: "F₂", electrons: 14, config: "(σ2s)²(σ*2s)²(σ2p)²(π2p)⁴(π*2p)⁴", order: 1, magnetic: "diamagnetic" },
];

const RESONANCE_MOLECULES = [
  { name: "Benzene C₆H₆", order: 1.5, length: 139, forms: 2 },
  { name: "Ozone O₃", order: 1.5, length: 128, forms: 2 },
  { name: "Carbonate CO₃²⁻", order: 1.33, length: 129, forms: 3 },
  { name: "Nitrate NO₃⁻", order: 1.33, length: 124, forms: 3 },
];

export function BondSim({ onGoal, preset }: SimProps) {
  const [tab, setTab] = useState<BondTab>((preset?.variant as BondTab) ?? "well");
  const [rPm, setRPm] = useState(140);
  const [dEN, setDEN] = useState(0.9);
  const [cationR, setCationR] = useState(102);
  const [anionR, setAnionR] = useState(181);
  const [charge, setCharge] = useState(1);
  const [resIdx, setResIdx] = useState(0);
  const [delocalized, setDelocalized] = useState(true);
  const [moIdx, setMoIdx] = useState(4);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [hybrid, setHybrid] = useState<1 | 2 | 3>(3);
  const [twist, setTwist] = useState(0);
  const goals = useGoals("bond", onGoal);

  const DE = 436; // kJ/mol H–H
  const RE = 74; // pm
  const A = 1.94 / 100; // pm⁻¹ (1.94 Å⁻¹)
  const energy = DE * Math.pow(1 - Math.exp(-A * (rPm - RE)), 2) - DE;

  const dipoleMoment = useMemo(() => {
    const frac = Math.min(1, 0.25 * dEN + 0.08 * dEN * dEN); // Hanney–Smith style ionic character
    return { ionic: frac * 100, // μ = δ·e·r for a representative 160 pm bond, in debye (1 D = 3.336e-30 C·m)
      mu: (frac * 1.602e-19 * 1.6e-10) / 3.336e-30 };
  }, [dEN]);

  const latticeU = useMemo(() => {
    const r0 = (cationR + anionR) * 1e-12; // m
    const M = 1.7476;
    const n = 9;
    const k = 8.988e9;
    const e = 1.602e-19;
    const U = -(6.022e23 * M * charge * charge * k * e * e) / (r0) * (1 - 1 / n);
    return U / 1000; // kJ/mol
  }, [cationR, anionR, charge]);

  const p = useRef({ r: 140, den: 0.9, twist: 0, phase: "in" as "in" | "out", deloc: true });
  p.current.r = rPm;
  p.current.den = dEN;
  p.current.twist = twist;
  p.current.phase = phase;
  p.current.deloc = delocalized;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");

      if (tab === "well") {
        /* live E(r) plot */
        const gx = 40, gy = 24, gw = w - 70, gh = h - 90;
        const rMin = 30, rMax = 320;
        const eMin = -560, eMax = 700;
        const X = (r: number) => gx + ((r - rMin) / (rMax - rMin)) * gw;
        const Y = (e: number) => gy + gh - ((e - eMin) / (eMax - eMin)) * gh;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.beginPath();
        ctx.moveTo(gx, Y(0));
        ctx.lineTo(gx + gw, Y(0));
        ctx.moveTo(X(rMin), gy);
        ctx.lineTo(X(rMin), gy + gh);
        ctx.stroke();
        [-400, -200, 0, 200, 400, 600].forEach((e) => {
          dashed(ctx, e === 0);
          ctx.strokeStyle = "rgba(255,255,255,0.08)";
          ctx.beginPath();
          ctx.moveTo(gx, Y(e));
          ctx.lineTo(gx + gw, Y(e));
          ctx.stroke();
          dashed(ctx, false);
          text(ctx, `${e}`, gx - 6, Y(e) + 3, 9, "#b9a077", "right");
        });
        [50, 100, 150, 200, 250, 300].forEach((r) => text(ctx, `${r}`, X(r), gy + gh + 16, 9, "#b9a077", "center"));
        ctx.strokeStyle = "#37cdf2";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#37cdf2";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        for (let r = rMin; r <= rMax; r += 1) {
          const e = DE * Math.pow(1 - Math.exp(-A * (r - RE)), 2) - DE;
          const y = Math.max(gy - 20, Math.min(gy + gh + 4, Y(e)));
          r === rMin ? ctx.moveTo(X(r), y) : ctx.lineTo(X(r), y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        text(ctx, "E (kJ/mol)", gx + 4, gy - 8, 10, "#8ce8ff", "left", 700);
        text(ctx, "internuclear distance r (pm)", gx + gw, gy + gh + 32, 10, "#8ce8ff", "right");

        const cx = X(rPm), cy = Y(Math.max(eMin + 10, Math.min(eMax, energy)));
        dashed(ctx, true);
        ctx.strokeStyle = "rgba(255,207,92,0.5)";
        ctx.beginPath();
        ctx.moveTo(cx, gy + gh);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        dashed(ctx, false);
        atom(ctx, cx, cy, 6, "#ff4d6d", undefined, 1.4);
        text(ctx, `(${rPm.toFixed(0)} pm, ${fmt(energy, 3)} kJ/mol)`, cx + 10, cy - 8, 11, "#ffcf5c", "left", 700);

        // the two atoms themselves, top strip
        const ay = gy + 30;
        const px1 = cx - Math.min(70, rPm * 0.28), px2 = cx + Math.min(70, rPm * 0.28);
        const overlap = Math.max(0, 1 - Math.abs(rPm - RE) / 90);
        // electron clouds stretching into the internuclear region
        ctx.save();
        for (let k = 0; k < 46; k++) {
          const side = k % 2 ? 1 : -1;
          const base = side > 0 ? px2 : px1;
          const jitter = Math.sin(t * 3 + k) * (7 + 5 * (1 - overlap));
          const pull = side > 0 ? -overlap * 26 : overlap * 26;
          ctx.fillStyle = `rgba(140,232,255,${0.15 + 0.35 * overlap})`;
          ctx.beginPath();
          ctx.arc(base + jitter * 0.6 + pull, ay + Math.cos(t * 2.4 + k * 1.7) * 9, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        atom(ctx, px1, ay, 11, "#e8eef7", "H", 0.9);
        atom(ctx, px2, ay, 11, "#e8eef7", "H", 0.9);
        if (rPm < 60) {
          text(ctx, "NUCLEAR REPULSION — E spikes upward", px1, ay - 22, 11, "#ff4d6d", "center", 700);
          arrow(ctx, px1, ay + 26, px1 - 26, ay + 26, "#ff4d6d", 2);
          arrow(ctx, px2, ay + 26, px2 + 26, ay + 26, "#ff4d6d", 2);
        } else if (overlap > 0.75) {
          text(ctx, "shared density between the nuclei = covalent bond", (px1 + px2) / 2, ay - 22, 11, "#b6f24c", "center", 700);
        }
        if (Math.abs(rPm - RE) < 4) goals.fire(SIM_GOALS.bond[0]);
      }

      if (tab === "en") {
        const cy = h * 0.4;
        const sep = 190;
        const cx1 = w / 2 - sep / 2, cx2 = w / 2 + sep / 2;
        const ionic = dEN > 1.9;
        const shift = ionic ? sep / 2 - 12 : (dEN / 3.3) * (sep / 2 - 26);
        // deforming electron density cloud
        ctx.save();
        for (let k = 0; k < 260; k++) {
          const a = (k / 260) * Math.PI * 2;
          const rad = 26 + 16 * Math.sin(a * 2 + t);
          const biasX = shift * 0.9;
          const x = w / 2 + Math.cos(a) * rad + biasX + Math.sin(t * 2 + k) * 4;
          const y = cy + Math.sin(a) * rad * 0.72 + Math.cos(t * 2 + k) * 4;
          ctx.fillStyle = `rgba(140,232,255,${0.05 + 0.05 * Math.sin(a + t)})`;
          ctx.beginPath();
          ctx.arc(x, y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        // shared electron pair sits closer to the hungrier atom
        const eX = w / 2 + shift * 0.92;
        atom(ctx, eX, cy, 6, "#8ce8ff", "e⁻", 1.6);
        atom(ctx, eX + 12, cy + 4, 6, "#8ce8ff", "e⁻", 1.6);
        atom(ctx, cx1, cy, 22, "#3ddbd9", "C", 0.7);
        atom(ctx, cx2, cy, 22 + dEN * 2, dEN > 2 ? "#7dff8a" : "#ff6b5a", dEN > 2 ? "Cl⁻" : "O", 0.7);
        const dPlus = ionic ? "+1" : `+${(dipoleMoment.ionic / 100).toFixed(2)}`;
        const dMinus = ionic ? "−1" : `−${(dipoleMoment.ionic / 100).toFixed(2)}`;
        text(ctx, ionic ? "CATION" : `δ${dPlus}`, cx1, cy - 32, 12, "#ff8a4c", "center", 700);
        text(ctx, ionic ? "ANION" : `δ${dMinus}`, cx2, cy - 34, 12, "#8ce8ff", "center", 700);
        if (dEN > 0.2) {
          arrow(ctx, cx1 + 34, cy + 40, cx2 - 34, cy + 40, "#ffcf5c", 2 + Math.min(4, dipoleMoment.mu * 0.6));
          text(ctx, `μ = ${dipoleMoment.mu.toFixed(2)} D`, (cx1 + cx2) / 2, cy + 58, 11, "#ffcf5c", "center", 700);
        }
        text(ctx, ionic ? "IONIC: electron transferred → lattice forms" : dEN > 0.5 ? "POLAR COVALENT: density dragged toward the hungrier atom" : "NONPOLAR COVALENT: density shared evenly", w / 2, cy + 86, 12, ionic ? "#7dff8a" : "#8ce8ff", "center", 700);

        // lattice preview
        const ly = h - 130;
        if (ionic) {
          const cellW = Math.max(16, 46 - (cationR + anionR) * 0.06);
          for (let i = 0; i < 7; i++)
            for (let j = 0; j < 3; j++) {
              const x = w / 2 - 3 * cellW + i * cellW;
              const y = ly + j * cellW;
              atom(ctx, x, y, (i + j) % 2 ? 6 : 10, (i + j) % 2 ? "#7dff8a" : "#3ddbd9", undefined, 0.5);
            }
          text(ctx, `NaCl-type lattice · U = ${fmt(latticeU, 3)} kJ/mol (Born–Landé, M = 1.7476, n = 9)`, w / 2, ly - 12, 11, "#b6f24c", "center", 700);
          goals.fire(SIM_GOALS.bond[1]);
        } else {
          text(ctx, "raise ΔEN past ≈1.9 to snap the electron across and build a crystal", w / 2, h - 16, 11, "#b9a077", "center");
        }
      }

      if (tab === "resonance") {
        const mol = RESONANCE_MOLECULES[resIdx];
        const cx = w / 2, cy = h * 0.44;
        const R = Math.min(90, w * 0.16);
        const nAtoms = mol.name.includes("Benzene") ? 6 : 3;
        const pts: number[][] = [];
        for (let i = 0; i < nAtoms; i++) {
          const a = (i / nAtoms) * Math.PI * 2 - Math.PI / 2;
          pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R * (nAtoms === 3 ? 0.9 : 1)]);
        }
        ctx.lineWidth = 3;
        if (delocalized) {
          // shimmering single delocalised cloud over all bonds
          for (let i = 0; i < nAtoms; i++) {
            const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % nAtoms];
            ctx.strokeStyle = `rgba(182,242,76,${0.45 + 0.35 * Math.sin(t * 3 + i)})`;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(182,242,76,${0.1 + 0.06 * Math.sin(t * 2)})`;
          ctx.beginPath();
          if (nAtoms === 6) ctx.arc(cx, cy, R * 0.62, 0, Math.PI * 2);
          else {
            ctx.moveTo(pts[0][0], pts[0][1]);
            pts.forEach((q) => ctx.lineTo(q[0], q[1]));
            ctx.closePath();
          }
          ctx.fill();
          text(ctx, "ONE structure · π electrons smeared over every bond at once", cx, cy + R + 40, 11, "#b6f24c", "center", 700);
          text(ctx, `bond order = ${mol.order.toFixed(2)} · every bond length = ${mol.length} pm (all identical!)`, cx, cy + R + 58, 11, "#ffcf5c", "center");
          goals.fire(SIM_GOALS.bond[2]);
        } else {
          // the WRONG picture: bonds bouncing between localized forms
          const k = Math.floor(t * 1.6) % mol.forms;
          for (let i = 0; i < nAtoms; i++) {
            const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % nAtoms];
            const dbl = (i + k) % 2 === 0;
            ctx.strokeStyle = dbl ? "#ff8a4c" : "rgba(255,255,255,0.5)";
            ctx.lineWidth = dbl ? 4 : 2.4;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            if (dbl) {
              const nx = (y2 - y1), ny = -(x2 - x1);
              const len = Math.hypot(nx, ny);
              ctx.beginPath();
              ctx.moveTo(x1 + (nx / len) * 7, y1 + (ny / len) * 7);
              ctx.lineTo(x2 + (nx / len) * 7, y2 + (ny / len) * 7);
              ctx.stroke();
            }
          }
          text(ctx, "MYTH: bonds do NOT flip. The ghost forms are bookkeeping, not reality.", cx, cy + R + 40, 11, "#ff4d6d", "center", 700);
          text(ctx, `if this were true, half the bonds would be ${120} pm and half ${150} pm — X-rays say otherwise`, cx, cy + R + 58, 10, "#b9a077", "center");
        }
        pts.forEach((q, i) => {
          const sym = nAtoms === 6 ? "C" : i === 0 ? mol.name.includes("Ozone") ? "O" : mol.name.includes("Carbonate") ? "C" : "N" : mol.name.includes("Ozone") ? "O" : "O";
          atom(ctx, q[0], q[1], 15, nAtoms === 6 ? "#3ddbd9" : i === 0 ? "#ff9f43" : "#ff6b5a", sym, 0.6);
        });
      }

      if (tab === "mo") {
        const sp = MO_SPECIES[moIdx];
        const cx = w / 2;
        const levels = [
          { y: 0.86, label: "σ*2p / π*2p", bonding: false },
          { y: 0.66, label: "π*2p", bonding: false },
          { y: 0.46, label: "σ2p / π2p", bonding: true },
          { y: 0.3, label: "σ*2s", bonding: false },
          { y: 0.14, label: "σ2s", bonding: true },
        ];
        const top = 30, bot = h - 90;
        // atomic orbitals on both sides
        [w * 0.14, w * 0.86].forEach((x, side) => {
          ctx.strokeStyle = "rgba(255,255,255,0.3)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x - 34, top + (bot - top) * 0.7);
          ctx.lineTo(x + 34, top + (bot - top) * 0.7);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x - 34, top + (bot - top) * 0.22);
          ctx.lineTo(x + 34, top + (bot - top) * 0.22);
          ctx.stroke();
          text(ctx, side === 0 ? "atom A" : "atom B", x, top - 8, 10, "#b9a077", "center");
        });
        levels.forEach((lv) => {
          const y = top + (bot - top) * (1 - lv.y);
          ctx.strokeStyle = lv.bonding ? "#b6f24c" : "#ff4d6d";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 46, y);
          ctx.lineTo(cx + 46, y);
          ctx.stroke();
          text(ctx, lv.label, cx + 54, y + 4, 9, lv.bonding ? "#b6f24c" : "#ff4d6d");
          // correlation lines
          dashed(ctx, true);
          ctx.strokeStyle = "rgba(255,255,255,0.12)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(w * 0.14 + 34, top + (bot - top) * (lv.bonding ? 0.7 : 0.22));
          ctx.lineTo(cx - 46, y);
          ctx.moveTo(w * 0.86 - 34, top + (bot - top) * (lv.bonding ? 0.7 : 0.22));
          ctx.lineTo(cx + 46, y);
          ctx.stroke();
          dashed(ctx, false);
        });
        // fill electrons into MO levels (simple filling for the chosen species)
        let left = sp.electrons;
        const fillOrder = [4, 3, 2, 1, 0]; // σ2s, σ*2s, bonding 2p, π*, σ*
        fillOrder.forEach((li) => {
          const lv = levels[li];
          const y = top + (bot - top) * (1 - lv.y);
          const take = Math.min(2, left);
          if (sp.name === "O₂" && li === 1) {
            // two electrons go into separate degenerate π* with parallel spins
            const half = Math.min(1, Math.max(0, left));
            for (let s = 0; s < half; s++) arrow(ctx, cx - 26 + s * 30, y + 8, cx - 26 + s * 30, y - 10, "#8ce8ff", 2.2);
            left -= Math.min(2, Math.max(0, left));
            return;
          }
          for (let s = 0; s < take; s++) arrow(ctx, cx - 20 + s * 40, y + 9, cx - 20 + s * 40, y - 9, "#8ce8ff", 2.2);
          left -= take;
        });
        text(ctx, `${sp.name}: ${sp.config}   bond order = ${sp.order}   ${sp.magnetic}`, cx, h - 56, 12, "#ffcf5c", "center", 700);

        // interference demo
        const iy = h - 26;
        ctx.strokeStyle = phase === "in" ? "#b6f24c" : "#ff4d6d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w - 20; x += 2) {
          const a = Math.sin((x * 0.05) - t * 3);
          const b = Math.sin((x * 0.05) - t * 3 + (phase === "in" ? 0 : Math.PI));
          const y = iy + (a + b) * 7;
          x === 0 ? ctx.moveTo(10 + x, y) : ctx.lineTo(10 + x, y);
        }
        ctx.stroke();
        text(ctx, phase === "in" ? "in-phase → constructive → BONDING MO (lower energy)" : "out-of-phase → node → ANTIBONDING MO* (higher energy)", 10, iy - 18, 10, phase === "in" ? "#b6f24c" : "#ff4d6d", "left", 700);
      }

      if (tab === "hybrid") {
        const cx = w * 0.3, cy = h * 0.5;
        const labels = ["sp", "sp²", "sp³"][hybrid - 1];
        const lobes = hybrid === 1 ? 2 : hybrid === 2 ? 3 : 4;
        text(ctx, `mix 1 s + ${hybrid === 1 ? 1 : hybrid === 2 ? 2 : 3} p  →  ${labels} hybrid orbitals (${labels === "sp" ? "180°" : labels === "sp²" ? "120°" : "109.5°"})`, cx, 26, 12, "#8ce8ff", "center", 700);
        for (let i = 0; i < lobes; i++) {
          const a = (i / lobes) * Math.PI * 2 + (hybrid === 3 ? 0.4 : 0) + Math.sin(t * 0.4) * 0.02;
          const len = 58;
          const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len * 0.75;
          ctx.save();
          const g = ctx.createLinearGradient(cx, cy, ex, ey);
          g.addColorStop(0, "rgba(140,232,255,0.05)");
          g.addColorStop(1, "rgba(140,232,255,0.5)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse((cx + ex) / 2, (cy + ey) / 2, len / 2, 13, a, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          arrow(ctx, cx, cy, ex, ey, "rgba(255,207,92,0.6)", 1.6);
          atom(ctx, ex, ey, 7, "#e8eef7", "H", 0.5);
        }
        atom(ctx, cx, cy, 13, "#3ddbd9", "C", 0.9);

        /* σ vs π twist bench */
        const tx = w * 0.66, ty = h * 0.5;
        const rad = (twist * Math.PI) / 180;
        const shear = Math.cos(rad);
        ctx.fillStyle = "#3ddbd9";
        atom(ctx, tx - 40, ty, 14, "#3ddbd9", "C", 0.8);
        atom(ctx, tx + 40, ty, 14, "#3ddbd9", "C", 0.8);
        // σ bond cylinder — unaffected by rotation
        ctx.fillStyle = "rgba(255,207,92,0.75)";
        ctx.fillRect(tx - 40, ty - 5, 80, 10);
        text(ctx, "σ (end-on, free to rotate)", tx, ty + 26, 10, "#ffcf5c", "center");
        // π cloud lobes above & below, sheared by twist
        const broken = Math.abs(shear) < 0.7;
        ctx.fillStyle = broken ? `rgba(255,77,109,${0.55 + 0.3 * Math.sin(t * 8)})` : "rgba(125,255,138,0.45)";
        ctx.beginPath();
        ctx.ellipse(tx, ty - 26 - 14 * Math.abs(shear), 46, 12 * Math.abs(shear) + 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(tx, ty + 26 + 14 * Math.abs(shear), 46, 12 * Math.abs(shear) + 2, 0, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, broken ? "π OVERLAP DESTROYED — rotation is LOCKED (cis/trans isomers exist)" : "π (side-on p overlap) intact", tx, ty - 62, 11, broken ? "#ff4d6d" : "#7dff8a", "center", 700);
        text(ctx, `twist = ${twist.toFixed(0)}° · overlap factor cos θ = ${shear.toFixed(2)}`, tx, h - 18, 11, "#8ce8ff", "center", 700);
        if (twist >= 60) goals.fire(SIM_GOALS.bond[2]);
        if (broken) {
          ctx.strokeStyle = "rgba(255,77,109,0.5)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(tx, ty, 66, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
    [tab, rPm, energy, dEN, dipoleMoment, latticeU, resIdx, delocalized, moIdx, phase, hybrid, twist, cationR, anionR, goals],
  );

  const loop = useCanvasLoop(
    draw,
    undefined,
    tab === "well"
      ? (pt) => setRPm(Math.round(Math.max(30, Math.min(320, 30 + ((pt.x - 40) / (pt.w - 70)) * 290))))
      : undefined,
  );

  return (
    <SimShell
      sim="bond"
      title="Bonding Laboratory — the energy well, ΔEN tug-of-war, resonance, MOs & π lock"
      chapter="Ch.9 · Ch.10"
      macro="Two colourless gases (H₂ and Cl₂) meet and, with a flash, make a corrosive new substance. Salt shatters into cubes. Benzene refuses to behave like an alkene."
      symbolic="Morse: E(r) = Dₑ(1 − e^(−a(r−rₑ)))² − Dₑ · %ionic ≈ 16Δχ + 3.5Δχ² · U = −NₐMz⁺z⁻e²/4πε₀r₀(1 − 1/n) · bond order = ½(b − a)"
      micro="Bonding is electrostatics: two nuclei sharing the electron density that collects BETWEEN them. Push the nuclei too close and nucleus–nucleus repulsion wins instantly."
      goalNames={["Find the well minimum (74 pm)", "Force an electron transfer", "See delocalisation, not flipping"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Drag inside the plot to slide the internuclear distance by hand. The minimum of E(r) IS the bond length; its depth IS the bond enthalpy."
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {([
              ["well", "⌒ potential well"],
              ["en", "⇄ ΔEN tug-of-war"],
              ["resonance", "≈ resonance"],
              ["mo", "∿ MO interference"],
              ["hybrid", "❋ hybridisation & π"],
            ] as [BondTab, string][]).map(([k, label]) => (
              <Btn key={k} small tone={tab === k ? "spark" : "ghost"} active={tab === k} onClick={() => setTab(k)}>
                {label}
              </Btn>
            ))}
          </div>
          {tab === "well" && <Slider label="Internuclear distance r" value={rPm} min={30} max={320} step={0.5} unit="pm" digits={1} onChange={setRPm} />}
          {tab === "en" && (
            <>
              <Slider label="ΔEN (electronegativity difference)" value={dEN} min={0} max={3.3} step={0.01} digits={2} onChange={setDEN} />
              <Slider label="cation radius" value={cationR} min={30} max={200} step={1} unit="pm" digits={0} onChange={setCationR} accent="#ff8a4c" />
              <Slider label="anion radius" value={anionR} min={100} max={260} step={1} unit="pm" digits={0} onChange={setAnionR} accent="#7dff8a" />
              <Slider label="ion charge |z|" value={charge} min={1} max={3} step={1} digits={0} onChange={(v) => setCharge(Math.round(v))} accent="#ffcf5c" />
            </>
          )}
          {tab === "resonance" && (
            <>
              <div className="flex flex-wrap gap-1">
                {RESONANCE_MOLECULES.map((m, i) => (
                  <Btn key={m.name} small tone="ghost" active={i === resIdx} onClick={() => setResIdx(i)}>
                    {m.name}
                  </Btn>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <Btn tone="acid" active={delocalized} onClick={() => setDelocalized(true)}>delocalised (TRUE)</Btn>
                <Btn tone="ember" active={!delocalized} onClick={() => setDelocalized(false)}>flipping bonds (MYTH)</Btn>
              </div>
            </>
          )}
          {tab === "mo" && (
            <>
              <div className="flex flex-wrap gap-1">
                {MO_SPECIES.map((s, i) => (
                  <Btn key={s.name} small tone="ghost" active={i === moIdx} onClick={() => setMoIdx(i)}>
                    {s.name}
                  </Btn>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <Btn tone="acid" active={phase === "in"} onClick={() => setPhase("in")}>in-phase (bonding)</Btn>
                <Btn tone="ember" active={phase === "out"} onClick={() => setPhase("out")}>out-of-phase (antibonding)</Btn>
              </div>
            </>
          )}
          {tab === "hybrid" && (
            <>
              <div className="flex flex-wrap gap-1">
                {[1, 2, 3].map((k) => (
                  <Btn key={k} small tone="ghost" active={hybrid === k} onClick={() => setHybrid(k as 1 | 2 | 3)}>
                    {["sp", "sp²", "sp³"][k - 1]}
                  </Btn>
                ))}
              </div>
              <Slider label="Twist the C=C bond" value={twist} min={0} max={90} step={1} unit="°" digits={0} onChange={setTwist} accent="#ff4d6d" />
            </>
          )}
        </>
      }
      readouts={
        <>
          {tab === "well" && (
            <>
              <Readout label="E(r)" value={`${fmt(energy, 3)} kJ/mol`} tone={energy < 0 ? "#b6f24c" : "#ff4d6d"} />
              <Readout label="Bond length rₑ" value="74 pm" tone="#8ce8ff" />
              <Readout label="Bond enthalpy" value="436 kJ/mol" tone="#ffcf5c" />
            </>
          )}
          {tab === "en" && (
            <>
              <Readout label="% ionic character" value={`${dipoleMoment.ionic.toFixed(1)} %`} tone="#7dff8a" />
              <Readout label="Dipole μ" value={`${dipoleMoment.mu.toFixed(2)} D`} tone="#ffcf5c" />
              <Readout label="Lattice energy" value={dEN > 1.9 ? `${fmt(latticeU, 3)} kJ/mol` : "—"} tone="#b6f24c" />
            </>
          )}
          {tab === "resonance" && (
            <>
              <Readout label="Bond order" value={RESONANCE_MOLECULES[resIdx].order.toFixed(2)} tone="#b6f24c" />
              <Readout label="Bond length" value={`${RESONANCE_MOLECULES[resIdx].length} pm`} tone="#ffcf5c" />
              <Readout label="Contributing forms" value={String(RESONANCE_MOLECULES[resIdx].forms)} tone="#8ce8ff" />
            </>
          )}
          {tab === "mo" && (
            <>
              <Readout label="Species" value={MO_SPECIES[moIdx].name} tone="#8ce8ff" />
              <Readout label="Bond order" value={String(MO_SPECIES[moIdx].order)} tone="#b6f24c" />
              <Readout label="Magnetism" value={MO_SPECIES[moIdx].magnetic} tone={MO_SPECIES[moIdx].magnetic.includes("PARA") ? "#ff4d6d" : "#ffcf5c"} />
            </>
          )}
          {tab === "hybrid" && (
            <>
              <Readout label="Hybridisation" value={["sp", "sp²", "sp³"][hybrid - 1]} tone="#8ce8ff" />
              <Readout label="π overlap" value={`${Math.abs(Math.cos((twist * Math.PI) / 180)).toFixed(2)}`} tone={Math.abs(Math.cos((twist * Math.PI) / 180)) < 0.7 ? "#ff4d6d" : "#7dff8a"} />
            </>
          )}
        </>
      }
    />
  );
}

/* ═════════════════════════ VSEPR BENCH (Ch.10) ═══════════════════════════ */

interface VseprPreset {
  name: string;
  formula: string;
  bonds: { el: string; en: number }[];
  lonePairs: number;
  geometry: string;
  ideal: number;
  polar: boolean;
}

const VSEPR: VseprPreset[] = [
  { name: "Linear", formula: "CO₂", bonds: [{ el: "O", en: 3.44 }, { el: "O", en: 3.44 }], lonePairs: 0, geometry: "linear", ideal: 180, polar: false },
  { name: "Trigonal planar", formula: "BF₃", bonds: [{ el: "F", en: 3.98 }, { el: "F", en: 3.98 }, { el: "F", en: 3.98 }], lonePairs: 0, geometry: "trigonal planar", ideal: 120, polar: false },
  { name: "Tetrahedral", formula: "CH₄", bonds: [{ el: "H", en: 2.2 }, { el: "H", en: 2.2 }, { el: "H", en: 2.2 }, { el: "H", en: 2.2 }], lonePairs: 0, geometry: "tetrahedral", ideal: 109.5, polar: false },
  { name: "Tetrahedral (halide)", formula: "CCl₄", bonds: [{ el: "Cl", en: 3.16 }, { el: "Cl", en: 3.16 }, { el: "Cl", en: 3.16 }, { el: "Cl", en: 3.16 }], lonePairs: 0, geometry: "tetrahedral", ideal: 109.5, polar: false },
  { name: "Trigonal pyramidal", formula: "NH₃", bonds: [{ el: "H", en: 2.2 }, { el: "H", en: 2.2 }, { el: "H", en: 2.2 }], lonePairs: 1, geometry: "trigonal pyramidal", ideal: 107, polar: true },
  { name: "Bent (2 LP)", formula: "H₂O", bonds: [{ el: "H", en: 2.2 }, { el: "H", en: 2.2 }], lonePairs: 2, geometry: "bent", ideal: 104.5, polar: true },
  { name: "Bent (1 LP)", formula: "SO₂", bonds: [{ el: "O", en: 3.44 }, { el: "O", en: 3.44 }], lonePairs: 1, geometry: "bent", ideal: 119, polar: true },
  { name: "Octahedral", formula: "SF₆", bonds: Array(6).fill({ el: "F", en: 3.98 }), lonePairs: 0, geometry: "octahedral", ideal: 90, polar: false },
  { name: "Trigonal bipyramidal", formula: "PCl₅", bonds: Array(5).fill({ el: "Cl", en: 3.16 }), lonePairs: 0, geometry: "trigonal bipyramidal", ideal: 120, polar: false },
];

const CPK_LOCAL: Record<string, string> = { H: "#e8eef7", O: "#ff6b5a", F: "#7dff8a", Cl: "#7dff8a", C: "#3ddbd9", N: "#4d8dff", S: "#ffc93c", P: "#ff9f43", B: "#ffb3b3" };

export function VseprSim({ onGoal }: SimProps) {
  const [idx, setIdx] = useState(4);
  const [showDipoles, setShowDipoles] = useState(true);
  const [polarGuess, setPolarGuess] = useState<boolean | null>(null);
  const [spin, setSpin] = useState(0.25);
  const goals = useGoals("vsepr", onGoal);
  const preset = VSEPR[idx];
  const central = preset.formula[0];

  const doms = useRef<{ v: number[]; type: "bond" | "lone"; el: string }[]>([]);
  const rot = useRef({ rx: 0.4, ry: 0.6, dragging: false, lx: 0, ly: 0 });
  const [angles, setAngles] = useState<{ min: number; max: number }>({ min: 0, max: 0 });
  const anglesRef = useRef({ min: 0, max: 0 });

  const rebuild = useCallback(() => {
    const arr: { v: number[]; type: "bond" | "lone"; el: string }[] = [];
    const total = preset.bonds.length + preset.lonePairs;
    for (let i = 0; i < total; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / total);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      arr.push({
        v: [Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi)],
        type: i < preset.bonds.length ? "bond" : "lone",
        el: i < preset.bonds.length ? preset.bonds[i].el : "LP",
      });
    }
    doms.current = arr;
  }, [preset]);

  useMemo(rebuild, [rebuild]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => {
      clear(ctx, w, h, "#05070d");
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.24;
      if (!rot.current.dragging) rot.current.ry += dt * spin;

      // relax domains by mutual repulsion on the unit sphere (lone pairs repel harder)
      const weight = (d: { type: string }) => (d.type === "lone" ? 1.45 : 1.0);
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < doms.current.length; i++) {
          const f = [0, 0, 0];
          for (let j = 0; j < doms.current.length; j++) {
            if (i === j) continue;
            const a = doms.current[i].v, b = doms.current[j].v;
            const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
            const len = Math.max(0.15, Math.hypot(d[0], d[1], d[2]));
            const mag = (weight(doms.current[i]) * weight(doms.current[j])) / (len * len * len);
            f[0] += d[0] * mag; f[1] += d[1] * mag; f[2] += d[2] * mag;
          }
          const a = doms.current[i].v;
          // project force onto tangent plane
          const dot = f[0] * a[0] + f[1] * a[1] + f[2] * a[2];
          const tx = f[0] - dot * a[0], ty = f[1] - dot * a[1], tz = f[2] - dot * a[2];
          a[0] += tx * dt * 6; a[1] += ty * dt * 6; a[2] += tz * dt * 6;
          const n = Math.hypot(a[0], a[1], a[2]) || 1;
          doms.current[i].v = [a[0] / n, a[1] / n, a[2] / n];
        }
      }

      const project = (v: number[]) => {
        const cosY = Math.cos(rot.current.ry), sinY = Math.sin(rot.current.ry);
        const cosX = Math.cos(rot.current.rx), sinX = Math.sin(rot.current.rx);
        const x1 = v[0] * cosY - v[2] * sinY;
        const z1 = v[0] * sinY + v[2] * cosY;
        const y2 = v[1] * cosX - z1 * sinX;
        const z2 = v[1] * sinX + z1 * cosX;
        const persp = 1 / (1 + z2 * 0.35);
        return { x: cx + x1 * R * persp, y: cy + y2 * R * persp, z: z2, s: persp };
      };

      // bond angle measurement
      const bonds = doms.current.filter((d) => d.type === "bond");
      let minA = 999, maxA = 0;
      for (let i = 0; i < bonds.length; i++)
        for (let j = i + 1; j < bonds.length; j++) {
          const dotv = bonds[i].v[0] * bonds[j].v[0] + bonds[i].v[1] * bonds[j].v[1] + bonds[i].v[2] * bonds[j].v[2];
          const ang = (Math.acos(Math.max(-1, Math.min(1, dotv))) * 180) / Math.PI;
          minA = Math.min(minA, ang);
          maxA = Math.max(maxA, ang);
        }
      if (bonds.length > 1 && (Math.abs(anglesRef.current.min - minA) > 0.15 || Math.abs(anglesRef.current.max - maxA) > 0.15)) {
        anglesRef.current = { min: minA, max: maxA };
        setAngles({ min: minA, max: maxA });
      }

      // central atom
      atom(ctx, cx, cy, 20, CPK_LOCAL[central] ?? "#b8c4d9", central, 0.8);

      const sorted = [...doms.current].map((d) => ({ d, pr: project(d.v) })).sort((a, b) => a.pr.z - b.pr.z);
      for (const { d, pr } of sorted) {
        const depth = 0.55 + 0.45 * ((pr.z + 1) / 2);
        if (d.type === "bond") {
          const dist = R * 1.45;
          const ex = cx + (pr.x - cx) * 1.45, ey = cy + (pr.y - cy) * 1.45;
          ctx.strokeStyle = `rgba(255,255,255,${0.35 * depth})`;
          ctx.lineWidth = 6 * pr.s;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          atom(ctx, ex, ey, 12 * pr.s, CPK_LOCAL[d.el] ?? "#b8c4d9", d.el, 0.5 * depth);
          if (showDipoles) {
            const enX = (preset.bonds.find((b) => b.el === d.el)?.en ?? 2.2) - 2.55;
            if (Math.abs(enX) > 0.05) {
              const dir = enX > 0 ? 1 : -1;
              const mx = cx + (ex - cx) * (dir > 0 ? 0.62 : 0.38);
              const my = cy + (ey - cy) * (dir > 0 ? 0.62 : 0.38);
              const nx = cx + (ex - cx) * (dir > 0 ? 0.78 : 0.22);
              const ny = cy + (ey - cy) * (dir > 0 ? 0.78 : 0.22);
              arrow(ctx, mx, my, nx, ny, "#ffcf5c", 2.2);
              text(ctx, dir > 0 ? "δ−" : "δ+", ex + 10, ey - 8, 11, "#ffcf5c");
              void dist;
            }
          }
        } else {
          // lone pair: fat translucent lobe, visibly larger than a bond pair
          const ex = cx + (pr.x - cx) * 1.05, ey = cy + (pr.y - cy) * 1.05;
          ctx.save();
          const g = ctx.createRadialGradient(ex, ey, 2, ex, ey, 34 * pr.s);
          g.addColorStop(0, "rgba(255,77,109,0.5)");
          g.addColorStop(1, "rgba(255,77,109,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(ex, ey, 34 * pr.s, 22 * pr.s, Math.atan2(ey - cy, ex - cx), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          text(ctx, "LP", ex, ey + 4, 11, "#ff4d6d", "center", 700);
        }
      }

      // net dipole
      let netx = 0, nety = 0;
      if (showDipoles) {
        for (const d of bonds) {
          const pr = project(d.v);
          const enX = (preset.bonds.find((b) => b.el === d.el)?.en ?? 2.2) - 2.55;
          netx += (pr.x - cx) * enX;
          nety += (pr.y - cy) * enX;
        }
        const mag = Math.hypot(netx, nety);
        if (mag > 6) {
          arrow(ctx, cx, cy, cx + netx * 0.5, cy + nety * 0.5, "#ff4d6d", 3.4);
          text(ctx, `net μ ≠ 0 → POLAR (${(mag / 60).toFixed(2)} D rel.)`, cx + netx * 0.5, cy + nety * 0.5 - 12, 11, "#ff4d6d", "center", 700);
        } else {
          text(ctx, "bond dipoles cancel exactly → NONPOLAR", cx, cy + R * 1.9, 11, "#b6f24c", "center", 700);
        }
      }

      text(ctx, `${preset.formula} · ${preset.bonds.length} bonding pairs + ${preset.lonePairs} lone pair(s) · AX${preset.bonds.length}E${preset.lonePairs}`, 16, 22, 12, "#8ce8ff", "left", 700);
      text(ctx, `measured bond angle = ${bonds.length > 1 ? minA.toFixed(1) + "° … " + maxA.toFixed(1) + "°" : "—"}  (ideal ${preset.ideal}°)`, 16, h - 16, 11, "#ffcf5c");
      text(ctx, "drag to rotate · lone-pair clouds physically squeeze the bonding pairs", w - 16, h - 16, 10, "#b9a077", "right");

      if (bonds.length > 1 && Math.abs(minA - preset.ideal) < 6) goals.fire(SIM_GOALS.vsepr[0]);
      if (preset.lonePairs > 0 && bonds.length > 1 && minA < 109.4 && preset.ideal < 109.5) goals.fire(SIM_GOALS.vsepr[1]);
      void t;
    },
    [preset, central, showDipoles, spin, goals],
  );

  const loop = useCanvasLoop(draw, rebuild, (pt) => {
    rot.current.dragging = pt.phase !== "up";
    if (pt.phase === "move") {
      rot.current.ry += pt.dx * 0.01;
      rot.current.rx += pt.dy * 0.01;
    }
  });

  return (
    <SimShell
      sim="vsepr"
      title="VSEPR Repulsion Bench — domains, lone-pair squeeze & dipole cancellation"
      chapter="Ch.10"
      macro="Water sticks to itself and boils at 100 °C while CO₂ is a gas at −78 °C. Shape decides whether a molecule has a permanent dipole."
      symbolic="AXₙEₘ notation · LP–LP > LP–BP > BP–BP repulsion · 109.5° (CH₄) → 107° (NH₃) → 104.5° (H₂O) · μ_net = Σ μ_bond vectors"
      micro="Electron domains are clouds of like charge. They spring apart until the repulsion is minimised — lone pairs are fatter because only one nucleus holds them."
      goalNames={["Reach the ideal geometry", "Watch lone pairs squeeze the angle", "Judge polar vs nonpolar"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note="Symmetry is the whole trick: CCl₄ has four strongly polar C–Cl bonds yet μ = 0 because the vectors cancel in a tetrahedron. Bend the shape (H₂O) and they add."
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {VSEPR.map((v, i) => (
              <Btn key={v.formula} small tone="ghost" active={i === idx} onClick={() => { setIdx(i); }}>
                {v.formula}
              </Btn>
            ))}
          </div>
          <Slider label="Auto-rotation" value={spin} min={0} max={1.4} step={0.01} unit="rad/s" digits={2} onChange={setSpin} />
          <div className="flex flex-wrap items-center gap-1.5">
            <Btn tone="acid" active={showDipoles} onClick={() => setShowDipoles((s) => !s)}>bond dipoles {showDipoles ? "on" : "off"}</Btn>
            <Btn tone="ghost" onClick={rebuild}>⟲ scramble & relax</Btn>
            <Btn tone="ember" active={polarGuess === true} onClick={() => { setPolarGuess(true); audio.play(polarGuess === preset.polar ? "success" : preset.polar ? "success" : "fail"); if (preset.polar) goals.fire(SIM_GOALS.vsepr[2]); }}>
              I call it POLAR
            </Btn>
            <Btn tone="spark" active={polarGuess === false} onClick={() => { setPolarGuess(false); audio.play(preset.polar ? "fail" : "success"); if (!preset.polar) goals.fire(SIM_GOALS.vsepr[2]); }}>
              I call it NONPOLAR
            </Btn>
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Geometry" value={preset.geometry} tone="#8ce8ff" />
          <Readout label="Ideal angle" value={`${preset.ideal}°`} tone="#ffcf5c" />
          <Readout label="Measured" value={angles.min ? `${angles.min.toFixed(1)}°` : "—"} tone="#b6f24c" />
          <Readout label="Domains" value={`${preset.bonds.length + preset.lonePairs}`} tone="#f7efe0" />
        </>
      }
    />
  );
}
