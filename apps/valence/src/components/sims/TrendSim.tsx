"use client";

/* Periodic-trends tug-of-war (Ch.8): +Z pulls, core electrons shield. */

import { useCallback, useState } from "react";
import {
  Btn, Readout, SimShell, Slider, arrow, atom, clear, dashed, grid, text,
  useCanvasLoop, useGoals, type SimProps,
} from "./common";
import { BY_SYMBOL } from "@/data/elements";
import { SIM_GOALS } from "@/data/chapters/types";

const SERIES = {
  "Period 2": ["Li", "Be", "B", "C", "N", "O", "F", "Ne"],
  "Period 3": ["Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"],
  "Group 1": ["Li", "Na", "K", "Rb", "Cs"],
  "Group 17": ["F", "Cl", "Br", "I", "At"],
} as const;

type SeriesName = keyof typeof SERIES;

/** elements whose first ionisation energy dips below the one before them */
const IE_DIPS = new Set(["B", "O", "Al", "S"]);

export function TrendSim({ onGoal }: SimProps) {
  const [series, setSeries] = useState<SeriesName>("Period 2");
  const [index, setIndex] = useState(0);
  const [shielding, setShielding] = useState(true);
  const goals = useGoals("trends", onGoal);

  const list = SERIES[series];
  const symbol = list[Math.min(index, list.length - 1)];
  const el = BY_SYMBOL[symbol];
  const valence = el.shells[el.shells.length - 1];
  const core = el.z - valence;
  const zEff = el.z - core; // simple core-shielding model used in the chapter

  const choose = useCallback(
    (name: SeriesName, i: number) => {
      setSeries(name);
      setIndex(i);
      const sym = SERIES[name][i];
      if (name.startsWith("Period") && i >= 6) goals.fire(SIM_GOALS.trends[0]);
      if (IE_DIPS.has(sym)) goals.fire(SIM_GOALS.trends[1]);
      if (name.startsWith("Group") && i >= 3) goals.fire(SIM_GOALS.trends[2]);
    },
    [goals],
  );

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, _dt: number, t: number) => {
      clear(ctx, w, h);
      grid(ctx, w, h, 40, "rgba(140,232,255,0.05)");
      const cx = w * 0.3;
      const cy = h * 0.48;
      const maxR = Math.min(w * 0.24, h * 0.4);
      const outer = ((el.radius ?? 100) / 270) * maxR; // drawn radius ∝ atomic radius (pm)

      const shells = el.shells.length;
      el.shells.forEach((count, s) => {
        const r = shells === 1 ? outer : 16 + ((outer - 16) * (s + 1)) / shells;
        const isValence = s === shells - 1;
        if (!isValence && shielding) {
          ctx.fillStyle = "rgba(255,138,76,0.07)";
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = isValence ? "rgba(140,232,255,0.7)" : "rgba(255,138,76,0.45)";
        ctx.lineWidth = isValence ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        const dots = Math.min(count, 18);
        for (let k = 0; k < dots; k++) {
          const a = (k / dots) * Math.PI * 2 + t * (0.9 - s * 0.12) * (s % 2 ? -1 : 1);
          atom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, isValence ? 4 : 2.6, isValence ? "#8ce8ff" : "#ff8a4c", undefined, 0.7);
        }
      });
      atom(ctx, cx, cy, 13, "#ffcf5c", `+${el.z}`, 0.9);

      // net inward pull on the valence shell ∝ Z_eff / r²
      const pull = Math.min(34, (zEff / Math.pow((el.radius ?? 100) / 100, 2)) * 5);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        arrow(ctx, cx + Math.cos(a) * (outer + pull + 8), cy + Math.sin(a) * (outer + pull + 8), cx + Math.cos(a) * (outer + 7), cy + Math.sin(a) * (outer + 7), "#b6f24c", 1 + pull / 14);
      }

      text(ctx, `${el.name} (${symbol})`, cx, 24, 14, "#f7efe0", "center", 700);
      text(ctx, `+${el.z} protons − ${core} shielding e⁻ = Z_eff ≈ +${zEff}`, cx, h - 14, 11, "#ffcf5c", "center", 700);

      // trend bars across the whole series
      const gx = w * 0.6;
      const gw = w - gx - 16;
      const panels = [
        { label: "atomic radius (pm)", color: "#8ce8ff", get: (s: string) => BY_SYMBOL[s].radius },
        { label: "1st ionisation energy (kJ/mol)", color: "#ff8a4c", get: (s: string) => BY_SYMBOL[s].ie1 },
        { label: "electronegativity (Pauling)", color: "#b6f24c", get: (s: string) => BY_SYMBOL[s].en },
      ];
      const ph = (h - 24) / panels.length;
      panels.forEach((panel, p) => {
        const top = 12 + p * ph;
        const values = list.map((s) => panel.get(s));
        const max = Math.max(...values.map((v) => v ?? 0), 1);
        text(ctx, panel.label, gx, top + 10, 10, panel.color, "left", 700);
        const bw = gw / list.length;
        values.forEach((v, i) => {
          const bh = ((v ?? 0) / max) * (ph - 36);
          const x = gx + i * bw;
          ctx.fillStyle = panel.color;
          ctx.globalAlpha = i === index ? 1 : 0.28;
          ctx.fillRect(x + 2, top + ph - 14 - bh, bw - 4, bh);
          ctx.globalAlpha = 1;
          text(ctx, list[i], x + bw / 2, top + ph - 3, 9, i === index ? "#f7efe0" : "#8d7551", "center");
          if (i === index) text(ctx, v === null ? "—" : String(v), x + bw / 2, top + ph - 18 - bh, 9, "#f7efe0", "center", 700);
        });
      });
      dashed(ctx, false);
    },
    [el, symbol, zEff, core, shielding, list, index],
  );

  const loop = useCanvasLoop(draw);

  return (
    <SimShell
      sim="trends"
      title="Periodic Tug-of-War — nuclear pull versus electron shielding"
      chapter="Ch.8"
      macro="Across a period the elements go from soft, violently reactive metals to reactive non-metals; down Group 1 each metal reacts with water more violently than the last."
      symbolic="Z_eff ≈ Z − S (S = core electrons) · radius ↓ across, ↑ down · IE₁ and electronegativity ↑ across, ↓ down"
      micro="Each added proton pulls harder on a shell that is not getting further away. Each added shell puts a new layer of core electrons between the nucleus and the outermost electron."
      goalNames={["Pull a period in to its halogen", "Find an ionisation-energy dip", "Stack shells down a group"]}
      achieved={goals.achieved}
      labels={goals.labels}
      loop={loop}
      note={
        IE_DIPS.has(symbol)
          ? symbol === "B" || symbol === "Al"
            ? `${symbol} dips: its outermost electron is in a p orbital, higher in energy than the filled s pair before it.`
            : `${symbol} dips: its fourth p electron must pair up, and the repulsion makes it easier to remove.`
          : "Radius values are the covalent/metallic radii from the Codex; noble-gas electronegativity is not tabulated for He, Ne and Ar."
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1 sm:col-span-2">
            {(Object.keys(SERIES) as SeriesName[]).map((name) => (
              <Btn key={name} tone={series === name ? "spark" : "ghost"} active={series === name} onClick={() => choose(name, 0)}>
                {name}
              </Btn>
            ))}
            <Btn tone="ember" active={shielding} onClick={() => setShielding((v) => !v)}>
              shielding {shielding ? "shown" : "hidden"}
            </Btn>
          </div>
          <Slider label="Slide along the series" value={index} min={0} max={list.length - 1} step={1} digits={0} onChange={(v) => choose(series, Math.round(v))} />
          <div className="flex flex-wrap gap-1">
            {list.map((s, i) => (
              <Btn key={s} small tone={i === index ? "acid" : "ghost"} active={i === index} onClick={() => choose(series, i)}>
                {s}
              </Btn>
            ))}
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Z_eff" value={`+${zEff}`} tone="#ffcf5c" />
          <Readout label="Radius" value={`${el.radius ?? "—"} pm`} tone="#8ce8ff" />
          <Readout label="IE₁" value={`${el.ie1 ?? "—"}`} tone="#ff8a4c" />
          <Readout label="EN" value={el.en?.toFixed(2) ?? "—"} tone="#b6f24c" />
        </>
      }
    />
  );
}
