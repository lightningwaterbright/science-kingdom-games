"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RNG } from "@/engine/rng";
import { audio } from "@/engine/audio";
import { checkNumeric, countSigFigs, displayAnswer } from "@/engine/sigfig";
import type { ArenaSnapshot, GeneratedProblem, ProblemTemplate } from "@/data/chapters/types";
import { fx } from "@/engine/fx";
import { NumberInput } from "./NumberInput";
import { Btn } from "./sims/common";

export interface ArenaResult {
  attempted: number;
  correct: number;
  firstTryCorrect: number;
  masteryPct: number;
  solvedIds: string[];
}

interface Slot {
  template: ProblemTemplate;
  variant: number;
  problem: GeneratedProblem;
}

/**
 * SCAFFOLDED MASTERY ARENA — the 3-tier hint ladder.
 *  • wrong #1 → conceptual intuition hint (+ animation highlight)
 *  • wrong #2 → variable / formula setup nudge
 *  • wrong #3 → first numerical step solved, plus a fresh randomised variant
 */
export function ArenaModal({
  title,
  subtitle,
  templates,
  seed,
  strictSigFigs,
  onFinish,
  onExit,
  compact,
  initial,
  onProgress,
}: {
  title: string;
  subtitle?: string;
  templates: ProblemTemplate[];
  seed: number;
  strictSigFigs: boolean;
  onFinish: (r: ArenaResult) => void;
  onExit?: () => void;
  compact?: boolean;
  /** resume point from a checkpoint */
  initial?: ArenaSnapshot;
  onProgress?: (s: ArenaSnapshot) => void;
}) {
  const [slots, setSlots] = useState<Slot[]>(() =>
    templates.map((t, i) => {
      const variant = initial?.variants[i] ?? 0;
      const p = t.make(new RNG(seed + i * 7919 + variant * 104729));
      return { template: t, variant, problem: p };
    }),
  );
  const [idx, setIdx] = useState(initial?.idx ?? 0);
  const [attempts, setAttempts] = useState<Record<number, number>>(initial?.attempts ?? {});
  const [input, setInput] = useState("");
  const [picked, setPicked] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<{ ok: boolean; msg: string } | null>(null);
  const [solved, setSolved] = useState<Record<number, boolean>>(initial?.solved ?? {});
  const [firstTry, setFirstTry] = useState<Record<number, boolean>>(initial?.firstTry ?? {});
  const [showSteps, setShowSteps] = useState(false);
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;

  useEffect(() => {
    progressRef.current?.({ idx, variants: slots.map((x) => x.variant), attempts, solved, firstTry });
  }, [idx, slots, attempts, solved, firstTry]);

  const slot = slots[idx];
  const p = slot.problem;
  const att = attempts[idx] ?? 0;
  const done = solved[idx];

  const submit = useCallback(() => {
    if (done) return;
    let ok = false;
    let msg = "";
    if (p.kind === "numeric") {
      const res = checkNumeric(input, p.answer, {
        relTol: p.relTol ?? 0.015,
        sigFigs: p.sigFigs ?? 3,
        strictSigFigs,
      });
      ok = res.ok;
      msg = ok
        ? `Verified. ${input.trim()} ${p.unit ?? ""} — ${strictSigFigs ? "and the significant figures check out." : "correct to tolerance."}`
        : res.message;
    } else {
      ok = picked === p.answer;
      msg = ok ? "Correct." : "Not that one — look again at the mechanism, not the memorised rule.";
    }
    const n = att + 1;
    setAttempts((a) => ({ ...a, [idx]: n }));
    if (ok) {
      audio.play("success");
      setSolved((s) => ({ ...s, [idx]: true }));
      setFirstTry((f) => ({ ...f, [idx]: n === 1 }));
      setVerdict({ ok: true, msg });
    } else {
      audio.play("fail");
      if (n >= 3) fx.critical();
      setVerdict({ ok: false, msg: n >= 3 ? `${msg} Tier 3 unlocked: the first step is solved for you below.` : msg });
    }
  }, [att, done, idx, input, p, picked, strictSigFigs]);

  const regenerateVariant = useCallback(() => {
    const v = slot.variant + 1;
    const fresh = slot.template.make(new RNG(seed + idx * 7919 + v * 104729));
    setSlots((s) => s.map((x, i) => (i === idx ? { ...x, variant: v, problem: fresh } : x)));
    setAttempts((a) => ({ ...a, [idx]: 0 }));
    setInput("");
    setPicked(null);
    setVerdict(null);
    setShowSteps(false);
    setSolved((s) => ({ ...s, [idx]: false }));
    audio.play("zap");
  }, [idx, seed, slot.template, slot.variant]);

  const next = useCallback(() => {
    setVerdict(null);
    setInput("");
    setPicked(null);
    setShowSteps(false);
    setIdx((i) => (i + 1) % slots.length);
  }, [slots.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (done) next();
        else submit();
      }
      if (e.key.toLowerCase() === "h" && att > 0 && att <= 3) audio.play("click");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [att, done, next, submit]);

  const stats = useMemo(() => {
    const solvedCount = Object.values(solved).filter(Boolean).length;
    const firstTryCount = Object.values(firstTry).filter(Boolean).length;
    const masteryPct = slots.length ? Math.round((firstTryCount / slots.length) * 70 + (solvedCount / slots.length) * 30) : 0;
    return { solvedCount, firstTryCount, masteryPct };
  }, [firstTry, slots.length, solved]);

  const finish = useCallback(() => {
    audio.play("triumph");
    onFinish({
      attempted: slots.length,
      correct: stats.solvedCount,
      firstTryCorrect: stats.firstTryCount,
      masteryPct: stats.masteryPct,
      solvedIds: slots.filter((_, i) => solved[i]).map((s) => s.problem.id),
    });
  }, [onFinish, slots, solved, stats]);

  if (!slot) return null;

  return (
    <div className={`panel ${compact ? "" : "max-w-5xl"} mx-auto w-full rounded-2xl p-4 sm:p-5`}>
      <header className="mb-3 flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-parchment-50 sm:text-lg">{title}</h3>
          {subtitle && <p className="text-[11px] text-parchment-200/60">{subtitle}</p>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex flex-wrap gap-1">
            {slots.map((s, i) => (
              <button
                key={s.problem.id + i}
                type="button"
                onClick={() => { setIdx(i); setVerdict(null); setInput(""); setPicked(null); setShowSteps(false); }}
                title={s.problem.title}
                aria-label={`Problem ${i + 1}: ${s.problem.title}${solved[i] ? " (solved)" : ""}`}
                className="dot-hit grid h-6 w-6 place-items-center"
              >
                <span
                  className={`block h-2.5 w-2.5 rounded-full border transition-all ${
                    solved[i] ? "border-acid-400 bg-acid-400" : i === idx ? "border-spark-300 bg-spark-400/60" : "border-white/25 bg-black/40"
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="eq text-[11px] text-parchment-200/60">
            {stats.solvedCount}/{slots.length}
          </span>
          {onExit && (
            <Btn tone="ghost" onClick={onExit}>
              ✕
            </Btn>
          )}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded border border-spark-400/40 bg-spark-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-spark-300">
              {p.skill}
            </span>
            <span className="rounded border border-white/15 bg-black/30 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-parchment-200/60">
              difficulty {"★".repeat(slot.template.difficulty)}
            </span>
            {slot.variant > 0 && (
              <span className="rounded border border-gold-400/40 bg-gold-400/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-gold-400">
                variant #{slot.variant}
              </span>
            )}
            <span className="ml-auto eq text-[10px] text-parchment-200/50">{p.id}</span>
          </div>

          <p className="text-[15px] leading-relaxed text-parchment-50">{p.prompt}</p>

          {p.givens && (
            <pre className="eq mt-2 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-2.5 text-[12px] leading-relaxed text-spark-300">
{p.givens}
            </pre>
          )}

          <div className="mt-3">
            {p.kind === "numeric" ? (
              <div className="flex flex-wrap items-center gap-2">
                <NumberInput value={input} onChange={setInput} disabled={done} />
                {p.unit && <span className="eq text-[13px] text-parchment-200/70">{p.unit}</span>}
                <Btn tone="acid" onClick={done ? next : submit}>
                  {done ? "next →" : "verify ⏎"}
                </Btn>
              </div>
            ) : (
              <div className="grid gap-1.5">
                {p.choices?.map((c, i) => {
                  const isPicked = picked === i;
                  const reveal = done && i === p.answer;
                  return (
                    <button
                      key={c + i}
                      type="button"
                      disabled={done}
                      onClick={() => { setPicked(i); audio.play("click"); }}
                      className={`rounded-lg border px-3 py-2 text-left text-[13px] leading-snug transition-all ${
                        reveal
                          ? "border-acid-400/70 bg-acid-400/15 text-acid-400"
                          : isPicked
                            ? "border-spark-400/70 bg-spark-400/15 text-spark-300"
                            : "border-white/12 bg-black/30 text-parchment-100/85 hover:border-white/30"
                      }`}
                    >
                      <span className="eq mr-2 text-parchment-200/50">{String.fromCharCode(65 + i)}</span>
                      {c}
                    </button>
                  );
                })}
                <Btn tone="acid" onClick={done ? next : submit}>
                  {done ? "next →" : "verify ⏎"}
                </Btn>
              </div>
            )}
          </div>

          {verdict && (
            <div
              className={`a-slide mt-3 rounded-lg border px-3 py-2 text-[13px] leading-relaxed ${
                verdict.ok ? "border-acid-400/50 bg-acid-400/10 text-acid-400" : "a-shake border-vex-400/50 bg-vex-400/10 text-vex-400"
              }`}
            >
              {verdict.msg}
            </div>
          )}

          {/* ── 3-tier hint ladder ── */}
          {att > 0 && (
            <div className="mt-3 space-y-2">
              {p.tiers.slice(0, Math.min(att, 3)).map((tier, i) => (
                <div
                  key={tier.title}
                  className={`a-slide rounded-lg border px-3 py-2 ${
                    i === 0
                      ? "border-spark-400/40 bg-spark-400/8"
                      : i === 1
                        ? "border-gold-400/40 bg-gold-400/8"
                        : "border-ember-400/50 bg-ember-400/10"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-parchment-100">
                      {tier.title}
                    </span>
                    {tier.highlight && (
                      <span className="eq rounded border border-white/20 bg-black/40 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-parchment-200/70">
                        ◉ replay {tier.highlight} lab
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] leading-relaxed text-parchment-100/85">{tier.body}</p>
                </div>
              ))}
              {att >= 3 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Btn tone="ember" onClick={() => setShowSteps((s) => !s)}>
                    {showSteps ? "hide full solution" : "show full worked solution"}
                  </Btn>
                  <Btn tone="spark" onClick={regenerateVariant}>
                    ↻ fresh randomised variant
                  </Btn>
                  <span className="text-[11px] text-parchment-200/60">
                    Prove mastery on new numbers — the ladder never hands you the answer twice.
                  </span>
                </div>
              )}
              {showSteps && (
                <div className="a-slide rounded-lg border border-white/15 bg-black/40 p-3">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/60">
                    Worked solution
                  </div>
                  <ol className="eq space-y-1 text-[12.5px] text-parchment-100/90">
                    {p.steps.map((s, i) => (
                      <li key={s + i}>
                        <span className="text-spark-300">{i + 1}.</span> {s}
                      </li>
                    ))}
                  </ol>
                  <div className="mt-2 rounded border border-gold-400/30 bg-gold-400/8 px-2 py-1.5 text-[12px] text-gold-400">
                    ⚠ Hot-spot trap: {p.trap}
                  </div>
                  <div className="eq mt-2 text-[13px] text-acid-400">
                    answer = {p.kind === "numeric" ? `${displayAnswer(p.answer, p.sigFigs ?? 3)} ${p.unit ?? ""}` : p.choices?.[p.answer]}
                    {strictSigFigs && p.kind === "numeric" && ` · ${countSigFigs(displayAnswer(p.answer, p.sigFigs ?? 3))} s.f. required`}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── side rail ── */}
        <aside className="space-y-3">
          <div className="rounded-xl border border-white/10 bg-black/30 p-3">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/55">
              Problem {idx + 1} of {slots.length}
            </div>
            <div className="font-display text-sm font-semibold text-parchment-50">{p.title}</div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-spark-500 to-acid-400 transition-all"
                style={{ width: `${(stats.solvedCount / Math.max(1, slots.length)) * 100}%` }}
              />
            </div>
            <div className="eq mt-2 grid grid-cols-2 gap-1 text-[11px] text-parchment-200/70">
              <span>solved: {stats.solvedCount}</span>
              <span>first try: {stats.firstTryCount}</span>
              <span>attempts here: {att}</span>
              <span>mastery: {stats.masteryPct}%</span>
            </div>
          </div>

          <div className="rounded-xl border border-parchment-200/20 bg-parchment-100/5 p-3">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/60">
              Hint ladder policy
            </div>
            <ul className="space-y-1 text-[11.5px] leading-relaxed text-parchment-100/80">
              <li className={att >= 1 ? "text-spark-300" : ""}>1st miss → conceptual intuition</li>
              <li className={att >= 2 ? "text-gold-400" : ""}>2nd miss → variables & formula setup</li>
              <li className={att >= 3 ? "text-ember-400" : ""}>3rd miss → first step solved + new variant</li>
            </ul>
            <p className="mt-2 text-[11px] text-parchment-200/55">
              {strictSigFigs
                ? "Strict Sig-Fig Mode ON — your reported digits must match the textbook rule."
                : "Strict Sig-Fig Mode OFF — numerical tolerance ±1.5 %."}
            </p>
          </div>

          <Btn tone="acid" onClick={finish}>
            ✓ finish & bank mastery
          </Btn>
        </aside>
      </div>
    </div>
  );
}
