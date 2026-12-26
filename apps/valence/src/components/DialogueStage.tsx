"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Emotion, Line, SpeakerId } from "@/data/chapters/types";
import { audio } from "@/engine/audio";

/* ══════════════════════ expressive SVG portraits ══════════════════════ */

const CAST: Record<SpeakerId, { name: string; role: string; accent: string; ring: string }> = {
  kira: { name: "DR. KIRA", role: "The Spark", accent: "#37cdf2", ring: "#8ce8ff" },
  bram: { name: "BRAM", role: "The Muscle", accent: "#ff8a4c", ring: "#ffcf5c" },
  tala: { name: "TALA", role: "The Artisan", accent: "#b6f24c", ring: "#dff7a8" },
  vex: { name: "MAGISTER VEX", role: "Order of Phlogiston", accent: "#ff4d6d", ring: "#ff8fa3" },
  narrator: { name: "THE CHRONICLE", role: "", accent: "#dcc79f", ring: "#f7efe0" },
  you: { name: "YOU", role: "Rebuilder", accent: "#c9a7ff", ring: "#e2d3ff" },
  codex: { name: "LIVE CODEX", role: "Reference", accent: "#7dff8a", ring: "#c9ffd0" },
};

function brow(e: Emotion): string {
  switch (e) {
    case "shock": return "M18 34 Q26 26 34 32 M46 32 Q54 26 62 34";
    case "angry": return "M18 36 L34 30 M46 30 L62 36";
    case "smug": return "M18 32 Q26 30 34 33 M46 30 Q54 28 62 31";
    case "think": return "M18 31 Q26 28 34 32 M46 34 Q54 32 62 30";
    case "grim": return "M18 33 L34 35 M46 35 L62 33";
    case "hype": return "M18 30 Q26 24 34 30 M46 30 Q54 24 62 30";
    default: return "M18 33 Q26 31 34 33 M46 33 Q54 31 62 33";
  }
}

function mouth(e: Emotion): string {
  switch (e) {
    case "hype": return "M30 56 Q40 70 50 56 Q40 62 30 56";
    case "shock": return "M40 62 m-6 0 a6 7 0 1 0 12 0 a6 7 0 1 0 -12 0";
    case "angry": return "M30 62 Q40 54 50 62";
    case "smug": return "M31 58 Q40 64 51 57";
    case "grim": return "M31 62 Q40 57 50 62";
    case "think": return "M33 60 Q40 63 47 59";
    default: return "M32 59 Q40 64 48 59";
  }
}

export function Portrait({ speaker, emotion = "calm", size = 92 }: { speaker: SpeakerId; emotion?: Emotion; size?: number }) {
  const cast = CAST[speaker];
  const skin = speaker === "narrator" ? "#dcc79f" : speaker === "vex" ? "#d8c9c0" : speaker === "bram" ? "#d9a377" : speaker === "tala" ? "#c98d5f" : "#f0c9a8";
  const hair = speaker === "kira" ? "#37cdf2" : speaker === "bram" ? "#8a5a34" : speaker === "tala" ? "#2f2a26" : speaker === "vex" ? "#4b2a3a" : "#b9a077";
  const eyeOpen = emotion !== "grim";

  return (
    <svg viewBox="0 0 80 88" width={size} height={(size * 88) / 92} role="img" aria-label={`${cast.name} portrait`}>
      <defs>
        <radialGradient id={`glow-${speaker}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor={cast.ring} stopOpacity="0.55" />
          <stop offset="100%" stopColor={cast.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="44" r="38" fill={`url(#glow-${speaker})`} className={emotion === "hype" ? "a-pulse" : undefined} />
      {speaker === "narrator" ? (
        <>
          <rect x="14" y="18" width="52" height="56" rx="6" fill="#e8dcc0" stroke="#8d7551" strokeWidth="2" />
          <path d="M14 24h52M14 74h52" stroke="#b9a077" strokeWidth="2" />
          {[32, 40, 48, 56, 64].map((y) => (
            <line key={y} x1="22" y1={y} x2="58" y2={y} stroke="#8d7551" strokeWidth="1.6" opacity="0.7" />
          ))}
          <circle cx="40" cy="18" r="6" fill={cast.accent} />
        </>
      ) : (
        <>
          {/* shoulders */}
          <path d={`M12 88 Q40 ${speaker === "bram" ? 62 : 70} 68 88 Z`} fill={cast.accent} opacity="0.35" />
          {/* head */}
          <ellipse cx="40" cy="44" rx={speaker === "bram" ? 25 : 23} ry="27" fill={skin} />
          {/* hair */}
          {speaker === "kira" && <path d="M16 36 Q18 12 40 14 Q64 12 64 38 Q56 26 40 27 Q24 26 16 36Z" fill={hair} />}
          {speaker === "bram" && (
            <>
              <path d="M15 34 Q18 14 40 15 Q62 14 65 34 Q56 24 40 25 Q24 24 15 34Z" fill={hair} />
              <path d="M20 58 Q40 82 60 58 Q56 74 40 76 Q24 74 20 58Z" fill={hair} opacity="0.9" />
            </>
          )}
          {speaker === "tala" && (
            <>
              <path d="M14 44 Q12 14 40 13 Q68 14 66 44 Q60 30 40 29 Q20 30 14 44Z" fill={hair} />
              <path d="M14 44 Q10 62 18 78 L24 74 Q18 58 20 44Z" fill={hair} opacity="0.85" />
              <path d="M66 44 Q70 62 62 78 L56 74 Q62 58 60 44Z" fill={hair} opacity="0.85" />
            </>
          )}
          {speaker === "vex" && (
            <>
              <path d="M12 46 Q10 12 40 11 Q70 12 68 46 Q64 26 40 25 Q16 26 12 46Z" fill={hair} />
              <path d="M12 46 L18 84 L24 82 L20 46Z" fill={hair} opacity="0.9" />
              <path d="M68 46 L62 84 L56 82 L60 46Z" fill={hair} opacity="0.9" />
            </>
          )}
          {speaker === "you" && <path d="M16 36 Q20 12 40 13 Q60 12 64 36 Q54 24 40 25 Q26 24 16 36Z" fill={hair} />}
          {/* goggles for kira/bram */}
          {(speaker === "kira" || speaker === "bram") && emotion === "hype" && (
            <path d="M14 24h52" stroke={cast.ring} strokeWidth="3" opacity="0.8" />
          )}
          {/* eyes */}
          {eyeOpen ? (
            <>
              <ellipse cx="29" cy="44" rx="5.4" ry="6" fill="#fff" />
              <ellipse cx="51" cy="44" rx="5.4" ry="6" fill="#fff" />
              <circle cx={29 + (emotion === "think" ? -1.4 : 0)} cy={44 + (emotion === "think" ? -1 : 0)} r="2.9" fill="#12161f" />
              <circle cx={51 + (emotion === "think" ? -1.4 : 0)} cy={44 + (emotion === "think" ? -1 : 0)} r="2.9" fill="#12161f" />
              <circle cx="30.4" cy="42.6" r="1" fill="#fff" />
              <circle cx="52.4" cy="42.6" r="1" fill="#fff" />
            </>
          ) : (
            <>
              <path d="M24 45h11M45 45h11" stroke="#2b2118" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          <path d={brow(emotion)} stroke={hair === "#2f2a26" ? "#3a322b" : hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d={mouth(emotion)} stroke="#7a3b34" strokeWidth="2.4" fill={emotion === "hype" || emotion === "shock" ? "#7a3b34" : "none"} strokeLinecap="round" />
          {speaker === "vex" && <path d="M22 62 Q40 74 58 62" stroke="#4b2a3a" strokeWidth="2" fill="none" opacity="0.6" />}
          {speaker === "tala" && <circle cx="40" cy="76" r="3" fill={cast.ring} opacity="0.8" />}
        </>
      )}
    </svg>
  );
}

/* ══════════════════════ dialogue stage ══════════════════════ */

const TYPE_SPEED = 14; // ms per character

export function DialogueStage({
  lines,
  sceneTitle,
  onDone,
  exitLabel = "continue →",
  autoAdvanceMs,
}: {
  lines: Line[];
  sceneTitle?: string;
  onDone: () => void;
  exitLabel?: string;
  autoAdvanceMs?: number;
}) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const [hype, setHype] = useState(false);
  const timer = useRef<number | null>(null);
  const line = lines[Math.min(i, lines.length - 1)];
  const full = line?.t ?? "";
  const typing = shown < full.length;

  useEffect(() => {
    setShown(0);
    setHype(false);
  }, [i]);

  useEffect(() => {
    if (timer.current) window.clearInterval(timer.current);
    if (!typing) {
      if (line?.s === "kira" && line.e === "hype") {
        setHype(true);
        audio.play("levelup");
      }
      if (autoAdvanceMs) timer.current = window.setTimeout(() => advance(), autoAdvanceMs);
      return;
    }
    timer.current = window.setInterval(() => {
      setShown((s) => {
        const next = Math.min(full.length, s + 2);
        if (next % 4 === 0) audio.play("click");
        return next;
      });
    }, TYPE_SPEED);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, typing, full.length]);

  const advance = useCallback(() => {
    if (shown < full.length) {
      setShown(full.length);
      return;
    }
    if (i + 1 >= lines.length) {
      audio.play("glass");
      onDone();
      return;
    }
    audio.play("ui");
    setI((v) => v + 1);
  }, [shown, full.length, i, lines.length, onDone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, button")) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance]);

  if (!line) return null;
  const cast = CAST[line.s];

  return (
    <div
      className="panel relative overflow-hidden rounded-2xl"
      onClick={advance}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && advance()}
    >
      <div className="v-blueprint pointer-events-none absolute inset-0 opacity-60" />
      {sceneTitle && (
        <div className="relative border-b border-white/10 bg-black/40 px-4 py-2">
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-parchment-200/70">
            {sceneTitle}
          </span>
        </div>
      )}
      <div className="relative flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:p-5">
        <div className="flex shrink-0 flex-col items-center gap-1">
          <div className={`rounded-full border-2 p-1 ${line.e === "hype" ? "a-floaty" : ""}`} style={{ borderColor: cast.accent }}>
            <Portrait speaker={line.s} emotion={line.e ?? "calm"} size={line.s === "narrator" ? 72 : 84} />
          </div>
          <div className="text-center">
            <div className="font-display text-[11px] font-bold tracking-wider" style={{ color: cast.accent }}>
              {cast.name}
            </div>
            {cast.role && <div className="text-[9px] uppercase tracking-widest text-parchment-200/45">{cast.role}</div>}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={`relative rounded-xl border-l-4 bg-black/35 px-4 py-3 ${line.s === "vex" ? "border-vex-400/70" : ""}`}
            style={{ borderColor: line.s === "vex" ? undefined : cast.accent }}
          >
            <p className={`text-[15px] leading-relaxed sm:text-[16px] ${line.s === "narrator" ? "italic text-parchment-200/80" : "text-parchment-50"}`}>
              {full.slice(0, shown)}
              {typing && <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-spark-300 align-middle" />}
            </p>
          </div>

          {hype && (
            <div className="a-slam pointer-events-none absolute right-6 top-2 -rotate-6 rounded-lg border-2 border-spark-300 bg-obsidian-900/90 px-3 py-1 font-display text-sm font-bold text-spark-300 text-shadow-glow sm:right-10">
              10 BILLION % VERIFIED!
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {lines.map((_, k) => (
                <span
                  key={k}
                  className={`h-1.5 w-4 rounded-full transition-all ${k < i ? "bg-spark-400/70" : k === i ? "bg-spark-300" : "bg-white/15"}`}
                />
              ))}
            </div>
            <span className="ml-auto text-[11px] text-parchment-200/50">
              {i + 1 >= lines.length && !typing ? exitLabel : typing ? "tap to reveal" : "tap →"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
