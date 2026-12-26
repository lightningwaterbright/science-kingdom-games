"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { audio } from "@/engine/audio";
import { masteryTier } from "@/engine/save";
import { ARCS, type Chapter, type GameState } from "@/data/chapters/types";
import { CHAPTERS, isUnlocked } from "@/data/chapters";
import { Btn } from "./sims/common";

const NODE_W = 214;
const NODE_H = 118;
const COL_GAP = 268;
const ROW_GAP = 132;

interface NodePos {
  x: number;
  y: number;
  chapter: Chapter;
}

export function TechTreeMap({
  state,
  onOpen,
}: {
  state: GameState;
  onOpen: (chapterId: number) => void;
}) {
  const [zoom, setZoom] = useState(0.82);
  const [pan, setPan] = useState({ x: 24, y: 8 });
  const [selected, setSelected] = useState<number | null>(null);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);

  const positions = useMemo<NodePos[]>(() => {
    const out: NodePos[] = [];
    ARCS.forEach((arc, ai) => {
      arc.chapters.forEach((cid, ri) => {
        out.push({ x: ai * COL_GAP + 40, y: ri * ROW_GAP + 92, chapter: CHAPTERS.find((c) => c.id === cid)! });
      });
    });
    return out;
  }, []);

  const width = ARCS.length * COL_GAP + 60;
  const height = Math.max(...ARCS.map((a) => a.chapters.length)) * ROW_GAP + 130;

  const onWheel = useCallback((e: React.WheelEvent) => {
    setZoom((z) => Math.max(0.4, Math.min(1.9, z - e.deltaY * 0.0012)));
  }, []);

  const sel = selected ? positions.find((p) => p.chapter.id === selected) : null;
  const selChapter = sel?.chapter;

  return (
    <div className="panel relative overflow-hidden rounded-2xl">
      <header className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/35 px-3 py-2">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-parchment-50">
          Civilization Blueprint · {CHAPTERS.length} chapters / {ARCS.length} era arcs
        </h2>
        <div className="ml-auto flex items-center gap-1.5">
          <Btn tone="ghost" small onClick={() => setZoom((z) => Math.min(1.9, z + 0.14))}>＋ zoom</Btn>
          <Btn tone="ghost" small onClick={() => setZoom((z) => Math.max(0.4, z - 0.14))}>－ zoom</Btn>
          <Btn tone="ghost" small onClick={() => { setZoom(0.82); setPan({ x: 24, y: 8 }); }}>⌂ reset</Btn>
          <span className="eq text-[11px] text-parchment-200/55">{Math.round(zoom * 100)}%</span>
        </div>
      </header>

      <div
        className="v-blueprint relative h-[clamp(260px,68dvh,640px)] cursor-grab touch-none select-none active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={(e) => {
          if (touches.current.size === 0) moved.current = 0;
          touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onPointerMove={(e) => {
          const prev = touches.current.get(e.pointerId);
          if (!prev) return;
          const dx = e.clientX - prev.x;
          const dy = e.clientY - prev.y;
          const others = [...touches.current.entries()].filter(([id]) => id !== e.pointerId);
          if (others.length) {
            const o = others[0][1];
            const before = Math.hypot(prev.x - o.x, prev.y - o.y);
            const after = Math.hypot(e.clientX - o.x, e.clientY - o.y);
            if (before > 0) setZoom((z) => Math.max(0.4, Math.min(1.9, z * (after / before))));
            moved.current += 20;
          } else {
            moved.current += Math.abs(dx) + Math.abs(dy);
            setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
          }
          touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onPointerUp={(e) => touches.current.delete(e.pointerId)}
        onPointerCancel={(e) => touches.current.delete(e.pointerId)}
        onPointerLeave={(e) => touches.current.delete(e.pointerId)}
      >
        <div
          className="tree-canvas absolute left-0 top-0 origin-top-left"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, width, height }}
        >
          {/* arc banners */}
          <svg width={width} height={height} className="absolute left-0 top-0 pointer-events-none">
            {ARCS.map((arc, ai) => (
              <g key={arc.id}>
                <rect
                  x={ai * COL_GAP + 22}
                  y={18}
                  width={NODE_W + 36}
                  height={height - 40}
                  rx={16}
                  fill="rgba(255,255,255,0.018)"
                  stroke={arc.color}
                  strokeOpacity={0.22}
                  strokeDasharray="6 6"
                />
                <text x={ai * COL_GAP + 40} y={44} fill={arc.color} fontSize={13} fontWeight={700} fontFamily="Space Grotesk, sans-serif">
                  {arc.name}
                </text>
                <text x={ai * COL_GAP + 40} y={62} fill="#dcc79f" fontSize={10} opacity={0.7} fontFamily="Inter, sans-serif">
                  {arc.settlement}
                </text>
              </g>
            ))}
            {/* dependency links */}
            {positions.map((p) =>
              p.chapter.prerequisites.map((pre) => {
                const from = positions.find((q) => q.chapter.id === pre);
                if (!from) return null;
                const done = state.chapters[pre]?.completed;
                const x1 = from.x + NODE_W;
                const y1 = from.y + NODE_H / 2;
                const x2 = p.x;
                const y2 = p.y + NODE_H / 2;
                const mx = (x1 + x2) / 2;
                return (
                  <g key={`${pre}-${p.chapter.id}`}>
                    <path
                      d={`M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={done ? "#b6f24c" : "rgba(140,232,255,0.28)"}
                      strokeWidth={done ? 2.4 : 1.6}
                      strokeDasharray={done ? undefined : "5 5"}
                    />
                    {done && <circle cx={x2 - 5} cy={y2} r={3.4} fill="#b6f24c" />}
                  </g>
                );
              }),
            )}
          </svg>

          {/* chapter nodes */}
          {positions.map((p) => {
            const prog = state.chapters[p.chapter.id];
            const tier = masteryTier(prog);
            const unlocked = isUnlocked(state, p.chapter.id);
            const active = selected === p.chapter.id;
            return (
              <button
                key={p.chapter.id}
                type="button"
                onClick={() => {
                  if (moved.current > 12) return; // that was a pan, not a tap

                  audio.play(prog?.completed ? "glass" : "ui");
                  setSelected(p.chapter.id);
                }}
                onDoubleClick={() => onOpen(p.chapter.id)}
                className={`group absolute flex flex-col items-stretch justify-start overflow-hidden rounded-xl border text-left transition-all duration-200 ${
                  active ? "z-20 scale-[1.03]" : "hover:z-10 hover:scale-[1.02]"
                }`}
                style={{
                  left: p.x,
                  top: p.y,
                  width: NODE_W,
                  height: NODE_H,
                  borderColor: prog?.completed ? tier.color : unlocked ? "rgba(140,232,255,0.35)" : "rgba(255,255,255,0.12)",
                  background: prog?.completed
                    ? `linear-gradient(150deg, ${tier.color}22, rgba(8,11,18,0.94) 65%)`
                    : unlocked
                      ? "linear-gradient(160deg, rgba(18,24,38,0.95), rgba(8,11,18,0.96))"
                      : "linear-gradient(160deg, rgba(12,15,22,0.9), rgba(6,8,12,0.95))",
                  boxShadow: active ? `0 0 0 1px ${tier.color}, 0 0 34px -8px ${tier.color}` : undefined,
                  opacity: unlocked ? 1 : 0.62,
                }}
              >
                <span className="flex items-center gap-1.5 border-b border-white/8 px-2 py-1">
                  <span className="eq rounded bg-black/45 px-1 text-[10px] font-bold" style={{ color: ARCS[p.chapter.arc - 1].color }}>
                    CH {String(p.chapter.id).padStart(2, "0")}
                  </span>
                  <span className="text-[13px] leading-none">{prog?.bossBeaten ? "👑" : prog?.completed ? "✓" : unlocked ? "◈" : "🔒"}</span>
                  <span className="eq ml-auto text-[9px] uppercase tracking-widest" style={{ color: tier.color }}>
                    {unlocked && !prog?.completed ? "Unexplored" : tier.label}
                  </span>
                </span>
                <span className="block px-2 pt-1.5 font-display text-[12.5px] font-bold leading-tight text-parchment-50">
                  {p.chapter.title}
                </span>
                <span className="mx-2 mt-1 text-[10.5px] leading-snug text-parchment-200/60 line-clamp-2">
                  {p.chapter.subtitle}
                </span>
                <span className="absolute bottom-1.5 left-2 right-2 flex items-center gap-1">
                  <span className="eq truncate text-[9.5px] text-parchment-200/45">
                    {p.chapter.invention.icon} {p.chapter.invention.name.slice(0, 26)}
                    {p.chapter.invention.name.length > 26 ? "…" : ""}
                  </span>
                  {prog?.stars ? (
                    <span className="ml-auto text-[10px] text-gold-400">{"★".repeat(prog.stars)}</span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* detail drawer */}
      {selChapter && (
        <div className="tree-sheet a-slide absolute bottom-3 left-3 right-3 z-30 max-h-[46%] overflow-y-auto rounded-xl border border-spark-400/35 bg-obsidian-900/95 p-3 backdrop-blur sm:left-auto sm:max-w-[520px]">
          <div className="flex flex-wrap items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="eq text-[10px] uppercase tracking-widest text-parchment-200/50">
                {ARCS[selChapter.arc - 1].name} · CH {selChapter.id}
              </div>
              <h3 className="font-display text-base font-bold text-parchment-50">{selChapter.title}</h3>
            </div>
            <Btn tone="ghost" small onClick={() => setSelected(null)}>✕</Btn>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-parchment-100/80">
            <span className="font-semibold text-ember-400">CRISIS · </span>
            {selChapter.crisis}
          </p>
          <div className="mt-2 grid gap-1.5 text-[11.5px] text-parchment-200/70 sm:grid-cols-2">
            <div>
              <span className="text-spark-300">Unlocks: </span>
              {selChapter.invention.icon} {selChapter.invention.name}
            </div>
            <div>
              <span className="text-spark-300">Requires: </span>
              {selChapter.prerequisites.length ? selChapter.prerequisites.map((p) => `CH ${p}`).join(", ") : "nothing — start here"}
            </div>
            <div>
              <span className="text-spark-300">Element badges: </span>
              {selChapter.elementBadges.join(" · ")}
            </div>
            <div>
              <span className="text-spark-300">Labs: </span>
              {selChapter.discovery.sims.map((s) => s.title).join(" · ")}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn
              tone="acid"
              onClick={() => {
                setSelected(null);
                onOpen(selChapter.id);
              }}
            >
              ▶ {isUnlocked(state, selChapter.id) ? "enter chapter" : "preview anyway (exam sprint)"}
            </Btn>
            <span className="self-center text-[11px] text-parchment-200/45">
              {selChapter.arena.problems.length} arena problems · {selChapter.boss.stages.length} boss stages ·{" "}
              {selChapter.discovery.objectives.length} discovery goals
            </span>
          </div>
        </div>
      )}

      <footer className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-black/30 px-3 py-2 text-[11px] text-parchment-200/60">
        <span className="uppercase tracking-widest text-parchment-200/40">drag to pan · pinch or scroll to zoom · tap a chapter</span>
        <span className="ml-auto flex flex-wrap gap-2">
          {(["bronze", "silver", "gold", "diamond"] as const).map((t) => {
            const c = { bronze: "#d08b52", silver: "#d7dfea", gold: "#ffcf5c", diamond: "#8ce8ff" }[t];
            const n = CHAPTERS.filter((ch) => masteryTier(state.chapters[ch.id]).key === t).length;
            return (
              <span key={t} className="eq" style={{ color: c }}>
                {t} ×{n}
              </span>
            );
          })}
        </span>
      </footer>
    </div>
  );
}
