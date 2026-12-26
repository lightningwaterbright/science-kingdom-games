"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { audio } from "@/engine/audio";
import { SIM_GOALS, type SimId } from "@/data/chapters/types";

/* ══════════════════════ canvas animation loop ══════════════════════ */

export type DrawFn = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dt: number,
  t: number,
) => void;

/** Uniform props every simulation accepts (chapter runner + Observatory). */
export interface SimProps {
  onGoal?: (id: string) => void;
  /** Observatory "god mode" slider overrides */
  preset?: Record<string, number | boolean | string>;
}

export interface LoopApi {
  wrapRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  playing: boolean;
  toggle: () => void;
  step: () => void;
  reset: () => void;
  time: () => number;
}

/** Canvas pointer event, already converted into the sim's logical coordinates. */
export interface SimPointer {
  x: number;
  y: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
  phase: "down" | "move" | "up";
}

/** Sims are laid out for at least this many logical px; narrower screens scale down. */
const MIN_LOGICAL_W = 600;

export function useCanvasLoop(
  draw: DrawFn,
  onReset?: () => void,
  onPointer?: (p: SimPointer) => void,
): LoopApi {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const visibleRef = useRef(true);
  const drawRef = useRef<DrawFn>(draw);
  drawRef.current = draw;
  const resetRef = useRef(onReset);
  resetRef.current = onReset;
  const pointerRef = useRef(onPointer);
  pointerRef.current = onPointer;
  const [playing, setPlaying] = useState(true);

  const geometry = useCallback(() => {
    const wrap = wrapRef.current;
    const cw = Math.max(1, wrap?.clientWidth ?? 1);
    const ch = Math.max(1, wrap?.clientHeight ?? 1);
    const scale = Math.min(1, cw / MIN_LOGICAL_W);
    return { cw, ch, scale, w: cw / scale, h: ch / scale };
  }, []);

  const paint = useCallback(
    (dt = 0) => {
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;
      const g = geometry();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr * g.scale, 0, 0, dpr * g.scale, 0, 0);
      drawRef.current(ctx, g.w, g.h, dt, timeRef.current);
    },
    [geometry],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const resize = () => {
      const g = geometry();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(g.cw * dpr);
      canvas.height = Math.floor(g.ch * dpr);
      canvas.style.width = `${g.cw}px`;
      canvas.style.height = `${g.ch}px`;
      paint();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    io.observe(wrap);

    /* pointer → logical coordinates */
    let held = false;
    let lx = 0;
    let ly = 0;
    const emit = (ev: PointerEvent, phase: SimPointer["phase"]) => {
      const rect = canvas.getBoundingClientRect();
      const g = geometry();
      const x = (ev.clientX - rect.left) / g.scale;
      const y = (ev.clientY - rect.top) / g.scale;
      pointerRef.current?.({ x, y, w: g.w, h: g.h, dx: x - lx, dy: y - ly, phase });
      lx = x;
      ly = y;
    };
    const down = (ev: PointerEvent) => {
      if (!pointerRef.current) return;
      held = true;
      canvas.setPointerCapture?.(ev.pointerId);
      const rect = canvas.getBoundingClientRect();
      const g = geometry();
      lx = (ev.clientX - rect.left) / g.scale;
      ly = (ev.clientY - rect.top) / g.scale;
      emit(ev, "down");
    };
    const move = (ev: PointerEvent) => held && emit(ev, "move");
    const up = (ev: PointerEvent) => {
      if (!held) return;
      held = false;
      emit(ev, "up");
    };
    canvas.style.touchAction = pointerRef.current ? "none" : "pan-y";
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    const frame = (now: number) => {
      rafRef.current = requestAnimationFrame(frame);
      const dt = Math.min(0.05, lastRef.current ? (now - lastRef.current) / 1000 : 0.016);
      lastRef.current = now;
      if (!playingRef.current || !visibleRef.current) return;
      timeRef.current += dt;
      paint(dt);
    };
    rafRef.current = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [paint, geometry]);

  // while paused, sliders must still repaint the frame
  useEffect(() => {
    if (!playingRef.current) paint();
  });

  const api = useMemo<LoopApi>(
    () => ({
      wrapRef,
      canvasRef,
      playing,
      toggle: () => {
        playingRef.current = !playingRef.current;
        setPlaying(playingRef.current);
        audio.play("click");
      },
      step: () => {
        timeRef.current += 1 / 30;
        paint(1 / 30);
        audio.play("click");
      },
      reset: () => {
        timeRef.current = 0;
        resetRef.current?.();
        paint();
        audio.play("glass");
      },
      time: () => timeRef.current,
    }),
    [playing, paint],
  );

  return api;
}

/* ══════════════════════ goal tracking ══════════════════════ */

export function useGoals(sim: SimId, onGoal?: (id: string) => void) {
  const [achieved, setAchieved] = useState<string[]>([]);
  const fired = useRef<Set<string>>(new Set());
  const fire = useCallback(
    (id: string) => {
      if (fired.current.has(id)) return;
      fired.current.add(id);
      setAchieved((a) => (a.includes(id) ? a : [...a, id]));
      audio.play("success");
      onGoal?.(id);
    },
    [onGoal],
  );
  const labels = SIM_GOALS[sim];
  return { achieved, fire, labels, reset: () => { fired.current.clear(); setAchieved([]); } };
}

/* ══════════════════════ UI atoms ══════════════════════ */

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  unit = "",
  digits = 2,
  onChange,
  accent = "#37cdf2",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  digits?: number;
  onChange: (v: number) => void;
  accent?: string;
}) {
  return (
    <label className="block select-none">
      <span className="flex items-baseline justify-between gap-2 text-[11px] uppercase tracking-wider text-parchment-200/70">
        <span>{label}</span>
        <span className="eq text-[12px] font-semibold" style={{ color: accent }}>
          {value.toFixed(digits)}
          {unit && <span className="ml-0.5 text-parchment-200/60">{unit}</span>}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
      />
    </label>
  );
}

export function Btn({
  children,
  onClick,
  active,
  tone = "spark",
  small,
  title,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  tone?: "spark" | "ember" | "acid" | "ghost";
  small?: boolean;
  title?: string;
}) {
  const tones: Record<string, string> = {
    spark: "border-spark-400/50 text-spark-300 hover:bg-spark-400/15",
    ember: "border-ember-400/50 text-ember-400 hover:bg-ember-400/15",
    acid: "border-acid-400/50 text-acid-400 hover:bg-acid-400/15",
    ghost: "border-white/15 text-parchment-100/80 hover:bg-white/10",
  };
  return (
    <button
      type="button"
      title={title}
      onClick={() => {
        audio.play("ui");
        onClick();
      }}
      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-all active:scale-95 ${
        tones[tone]
      } ${active ? "bg-white/15 shadow-[0_0_18px_-4px_currentColor]" : "bg-black/20"} ${
        small ? "text-[10px]" : ""
      }`}
    >
      {children}
    </button>
  );
}

export function Readout({ label, value, tone = "#f7efe0" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/30 px-2 py-1">
      <div className="text-[9px] uppercase tracking-widest text-parchment-200/55">{label}</div>
      <div className="eq text-[13px] font-semibold leading-tight" style={{ color: tone }}>
        {value}
      </div>
    </div>
  );
}

export function GoalStrip({
  labels,
  achieved,
  names,
}: {
  labels: readonly string[];
  achieved: string[];
  names: string[];
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {labels.map((id, i) => {
        const done = achieved.includes(id);
        return (
          <span
            key={id}
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all ${
              done
                ? "border-acid-400/60 bg-acid-400/15 text-acid-400"
                : "border-white/12 bg-black/25 text-parchment-200/55"
            }`}
          >
            {done ? "✓ " : "○ "}
            {names[i] ?? id}
          </span>
        );
      })}
    </div>
  );
}

/* ══════════════════════ shell ══════════════════════ */

export interface SimShellProps {
  sim: SimId;
  title: string;
  chapter: string;
  macro: string;
  symbolic: string;
  micro: string;
  goalNames: [string, string, string];
  achieved: string[];
  labels: readonly string[];
  loop: LoopApi;
  controls?: ReactNode;
  readouts?: ReactNode;
  children?: ReactNode;
  onGoalClick?: (id: string) => void;
  note?: string;
}

export function SimShell(p: SimShellProps) {
  return (
    <section className="panel overflow-hidden rounded-2xl">
      <header className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/30 px-3 py-2">
        <span className="rounded-md border border-spark-400/40 bg-spark-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-spark-300">
          {p.chapter}
        </span>
        <h3 className="font-display text-sm font-bold text-parchment-50">{p.title}</h3>
        <div className="ml-auto flex items-center gap-1.5">
          <Btn onClick={p.loop.toggle} tone="spark">
            {p.loop.playing ? "❚❚ Pause" : "▶ Play"}
          </Btn>
          <Btn onClick={p.loop.step} tone="ghost" title="Advance one frame">
            ⏭ Step
          </Btn>
          <Btn onClick={p.loop.reset} tone="ghost" title="Reset simulation">
            ⟲ Reset
          </Btn>
        </div>
      </header>

      <div className="grid gap-0 lg:grid-cols-[1fr_248px]">
        <div className="relative">
          <div ref={p.loop.wrapRef} className="relative h-[300px] w-full sm:h-[clamp(280px,70dvh,360px)] lg:h-[420px]">
            <canvas
              ref={p.loop.canvasRef}
              role="img"
              aria-label={`${p.title} — live simulation canvas. ${p.micro}`}
              className="block h-full w-full rounded-b-none"
            />
          </div>
          <p className="rotate-hint px-3 py-1 text-center text-[11px] text-gold-400">↻ Rotate your phone to landscape for a larger lab</p>
          {p.controls && (
            <div className="grid gap-3 border-t border-white/10 bg-black/25 px-3 py-2.5 sm:grid-cols-2">
              {p.controls}
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-2.5 border-t border-white/10 bg-black/25 p-3 lg:border-l lg:border-t-0">
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/50">
              Discovery goals
            </div>
            <GoalStrip labels={p.labels} achieved={p.achieved} names={p.goalNames} />
          </div>
          {p.readouts && <div className="grid grid-cols-2 gap-1.5">{p.readouts}</div>}
          <LensStrip macro={p.macro} symbolic={p.symbolic} micro={p.micro} />
          {p.note && (
            <p className="rounded-md border border-parchment-200/15 bg-parchment-100/5 px-2 py-1.5 text-[11px] leading-relaxed text-parchment-100/75">
              {p.note}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

export function LensStrip({ macro, symbolic, micro }: { macro: string; symbolic: string; micro: string }) {
  const [lens, setLens] = useState<"macro" | "symbolic" | "micro">("micro");
  const body = lens === "macro" ? macro : lens === "symbolic" ? symbolic : micro;
  const items: { k: "macro" | "symbolic" | "micro"; label: string; color: string }[] = [
    { k: "macro", label: "MACRO", color: "#ff8a4c" },
    { k: "symbolic", label: "SYMBOLIC", color: "#ffcf5c" },
    { k: "micro", label: "MICRO", color: "#37cdf2" },
  ];
  return (
    <div>
      <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/50">
        Three-level lens
      </div>
      <div className="mb-1.5 flex gap-1">
        {items.map((it) => (
          <button
            key={it.k}
            type="button"
            onClick={() => {
              audio.play("click");
              setLens(it.k);
            }}
            className={`flex-1 rounded border px-1 py-0.5 text-[9px] font-bold tracking-wider transition-all ${
              lens === it.k ? "bg-white/10" : "border-white/10 bg-black/25 text-parchment-200/50"
            }`}
            style={lens === it.k ? { borderColor: it.color, color: it.color } : undefined}
          >
            {it.label}
          </button>
        ))}
      </div>
      <p className="min-h-[64px] rounded-md border border-white/10 bg-black/30 px-2 py-1.5 text-[11px] leading-relaxed text-parchment-100/80">
        {body}
      </p>
    </div>
  );
}

/* ══════════════════════ drawing helpers ══════════════════════ */

export function clear(ctx: CanvasRenderingContext2D, w: number, h: number, bg = "#080b12") {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
}

export function grid(ctx: CanvasRenderingContext2D, w: number, h: number, step = 32, color = "rgba(140,232,255,0.06)") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = 0; y <= h; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
  }
  ctx.stroke();
}

export function atom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  label?: string,
  glow = 0.6,
) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.35, color);
  g.addColorStop(1, shade(color, -0.45));
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 3 * glow;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  if (label) {
    ctx.fillStyle = "rgba(8,11,18,0.85)";
    ctx.font = `600 ${Math.max(8, r * 0.85)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y + 0.5);
  }
  ctx.restore();
}

export function shade(hex: string, amt: number): string {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3 ? c.replace(/(.)/g, "$1$1") : c, 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt * 255));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt * 255));
  const b = Math.max(0, Math.min(255, (n & 255) + amt * 255));
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size = 12,
  color = "#e8eef7",
  align: CanvasTextAlign = "left",
  weight = 500,
) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

export function arrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = Math.min(12, 4 + width * 2.2);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * head * 0.6, y2 - Math.sin(ang) * head * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - 0.4), y2 - head * Math.sin(ang - 0.4));
  ctx.lineTo(x2 - head * Math.cos(ang + 0.4), y2 - head * Math.sin(ang + 0.4));
  ctx.closePath();
  ctx.fill();
}

export function dashed(ctx: CanvasRenderingContext2D, on: boolean) {
  ctx.setLineDash(on ? [5, 5] : []);
}

/** roundRect with a fallback for engines that lack it. */
export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** wavelength (nm) → rgb, for spectrum / photon animations */
export function wavelengthToRgb(nm: number): string {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm >= 490 && nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm >= 645 && nm <= 780) { r = 1; }
  else if (nm < 380) { r = 0.4; b = 0.6; }
  else { r = 0.5; }
  let f = 1;
  if (nm > 700) f = 0.3 + (0.7 * (780 - nm)) / 80;
  else if (nm < 420) f = 0.3 + (0.7 * (nm - 380)) / 40;
  const conv = (c: number) => Math.round(255 * Math.pow(Math.max(0, c) * f, 0.8));
  return `rgb(${conv(r)},${conv(g)},${conv(b)})`;
}
