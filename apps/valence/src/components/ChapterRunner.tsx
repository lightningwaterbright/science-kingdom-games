"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ArenaSnapshot, Chapter, ChapterProgress, Checkpoint, GeneratedProblem, ProblemTemplate } from "@/data/chapters/types";
import { ARCS } from "@/data/chapters/types";
import { CHAPTERS, instantiate, xpFor, starsFor } from "@/data/chapters";
import { audio } from "@/engine/audio";
import { DialogueStage } from "./DialogueStage";
import { MacroMicroLens } from "./MacroMicroLens";
import { CraftingPuzzle } from "./CraftingPuzzle";
import { ArenaModal, type ArenaResult } from "./ArenaModal";
import { SimHost } from "./sims/registry";
import { Btn } from "./sims/common";

type Beat = "cold" | "discovery" | "crafting" | "arena" | "boss" | "done";
const BEATS: { k: Beat; n: number; label: string; icon: string }[] = [
  { k: "cold", n: 1, label: "Cold Open", icon: "🎬" },
  { k: "discovery", n: 2, label: "Discovery Lab", icon: "🔬" },
  { k: "crafting", n: 3, label: "Crafting Puzzle", icon: "⚒️" },
  { k: "arena", n: 4, label: "Mastery Arena", icon: "⚔️" },
  { k: "boss", n: 5, label: "Boss Breakthrough", icon: "👑" },
];

export interface ChapterOutcome {
  progress: ChapterProgress;
  xp: number;
  invention: string;
}

export function ChapterRunner({
  chapter,
  priorProgress,
  strictSigFigs,
  onFinish,
  onExit,
  checkpoint,
  onCheckpoint,
  onRestart,
}: {
  onRestart: () => void;
  checkpoint?: Checkpoint;
  onCheckpoint: (c: Checkpoint) => void;
  chapter: Chapter;
  priorProgress?: ChapterProgress;
  strictSigFigs: boolean;
  onFinish: (o: ChapterOutcome) => void;
  onExit: () => void;
}) {
  const [beat, setBeat] = useState<Beat>(checkpoint?.beat ?? "cold");
  const [seed] = useState(() => checkpoint?.seed ?? Math.floor(Math.random() * 1e6) + chapter.id * 9973);
  const [discoveries, setDiscoveries] = useState<Record<string, boolean>>(checkpoint?.discoveries ?? priorProgress?.discoveries ?? {});
  const [craftTries, setCraftTries] = useState(checkpoint?.craftTries ?? 0);
  const [arena, setArena] = useState<ArenaResult | null>(checkpoint?.arena ?? null);
  const [arenaSnapshot, setArenaSnapshot] = useState<ArenaSnapshot | undefined>(checkpoint?.arenaSnapshot);
  const [bossStage, setBossStage] = useState(checkpoint?.bossStage ?? 0);
  const [bossIntroSeen, setBossIntroSeen] = useState(checkpoint?.bossIntroSeen ?? false);
  const [bossSolved, setBossSolved] = useState<Record<number, boolean>>(checkpoint?.bossSolved ?? {});

  // Android can kill a backgrounded app at any moment, so checkpoint every step.
  const saveRef = useRef(onCheckpoint);
  saveRef.current = onCheckpoint;
  useEffect(() => {
    if (beat === "done") return;
    saveRef.current({ beat, seed, discoveries, craftTries, arena: arena ?? undefined, arenaSnapshot, bossStage, bossIntroSeen, bossSolved });
  }, [beat, seed, discoveries, craftTries, arena, arenaSnapshot, bossStage, bossIntroSeen, bossSolved]);
  const [tab, setTab] = useState<"lab" | "reference">("lab");
  const [simTab, setSimTab] = useState(0);

  // each new beat starts at the top of the screen
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [beat, bossStage]);

  const arc = ARCS[chapter.arc - 1];
  const objectives = chapter.discovery.objectives;
  const objectivesMet = objectives.filter((o) => discoveries[o.id]).length;

  const recordGoal = useCallback((id: string) => {
    setDiscoveries((d) => (d[id] ? d : { ...d, [id]: true }));
  }, []);

  const finish = useCallback(
    (bossBeaten: boolean) => {
      const solved = Object.values(bossSolved).filter(Boolean).length;
      const bossStages = chapter.boss.stages.filter((s) => s.kind !== "dialogue").length;
      const bossPct = bossStages ? Math.round((solved / bossStages) * 100) : 100;
      const masteryPct = Math.round(((arena?.masteryPct ?? 0) * 0.6 + bossPct * 0.4));
      const stars = starsFor(arena?.firstTryCorrect ?? 0, arena?.attempted ?? 1, bossBeaten);
      const xp = xpFor(chapter.id, masteryPct, bossBeaten);
      audio.play("triumph");
      onFinish({
        progress: {
          chapterId: chapter.id,
          completed: true,
          bossBeaten,
          stars,
          masteryPct,
          discoveries,
          attempts: arena?.attempted ?? 0,
          correct: arena?.correct ?? 0,
          lastPlayed: Date.now(),
        },
        xp,
        invention: chapter.invention.name,
      });
    },
    [arena, bossSolved, chapter, discoveries, onFinish],
  );

  const stage = chapter.boss.stages[bossStage];
  const bossDone = bossStage >= chapter.boss.stages.length;

  const advanceBossStage = useCallback(
    (ok: boolean) => {
      if (stage && stage.kind !== "dialogue") setBossSolved((s) => ({ ...s, [bossStage]: ok || s[bossStage] }));
      setBossStage((b) => b + 1);
      audio.play("glass");
    },
    [bossStage, stage],
  );

  const arenaProblems = useMemo(() => chapter.arena.problems, [chapter]);

  return (
    <div className="space-y-3">
      {/* ── header ── */}
      <header className="panel rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest" style={{ borderColor: arc.color, color: arc.color }}>
            {arc.name}
          </span>
          <span className="eq text-[11px] text-parchment-200/50">CHAPTER {String(chapter.id).padStart(2, "0")} / {CHAPTERS.length}</span>
          <Btn tone="ghost" small onClick={onExit}>✕ exit to map</Btn>
          {beat !== "cold" && beat !== "done" && <Btn tone="ghost" small onClick={onRestart}>↺ restart chapter</Btn>}
          <div className="ml-auto flex gap-1">
            {(["lab", "reference"] as const).map((t) => (
              <Btn key={t} small tone={tab === t ? "spark" : "ghost"} active={tab === t} onClick={() => setTab(t)}>
                {t === "lab" ? "◉ story & lab" : "📖 chapter reference"}
              </Btn>
            ))}
          </div>
        </div>
        <h1 className="mt-1.5 font-display text-xl font-bold leading-tight text-parchment-50 sm:text-2xl">
          {chapter.title}
        </h1>
        <p className="text-[12.5px] text-parchment-200/65">{chapter.subtitle}</p>

        {/* beat tracker */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {BEATS.map((b, i) => {
            const order = ["cold", "discovery", "crafting", "arena", "boss"] as const;
            const cur = order.indexOf(beat === "done" ? "boss" : beat);
            const state = beat === "done" ? "done" : i < cur ? "done" : i === cur ? "now" : "todo";
            return (
              <div key={b.k} className="flex items-center gap-1.5">
                <span
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-semibold transition-all ${
                    state === "done"
                      ? "border-acid-400/50 bg-acid-400/12 text-acid-400"
                      : state === "now"
                        ? "a-pulse border-spark-300/70 bg-spark-400/15 text-spark-300"
                        : "border-white/12 bg-black/25 text-parchment-200/40"
                  }`}
                >
                  {b.icon} {b.n}. {b.label}
                </span>
                {i < BEATS.length - 1 && <span className="text-parchment-200/25">→</span>}
              </div>
            );
          })}
          {beat === "done" && (
            <span className="rounded-lg border border-gold-400/60 bg-gold-400/15 px-2 py-1 text-[10.5px] font-bold text-gold-400">
              ★ CHAPTER COMPLETE
            </span>
          )}
        </div>
      </header>

      {tab === "reference" ? (
        <ChapterReference chapter={chapter} />
      ) : (
        <>
          {/* ── BEAT 1 · COLD OPEN ── */}
          {beat === "cold" && (
            <DialogueStage
              sceneTitle={`Beat 1 · Cold Open — ${chapter.crisis.slice(0, 68)}…`}
              lines={chapter.coldOpen}
              exitLabel="enter the discovery lab →"
              onDone={() => { audio.play("glass"); setBeat("discovery"); }}
            />
          )}

          {/* ── BEAT 2 · DISCOVERY LAB ── */}
          {beat === "discovery" && (
            <div className="space-y-3">
              <DialogueStage
                sceneTitle="Beat 2 · Interactive Discovery Lab"
                lines={chapter.discovery.intro}
                exitLabel="to the benches ↓"
                onDone={() => undefined}
              />
              <div className="panel rounded-2xl p-3">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-sm font-bold uppercase tracking-widest text-spark-300">
                    Discovery objectives · {objectivesMet}/{objectives.length}
                  </h3>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-spark-500 to-acid-400 transition-all" style={{ width: `${(objectivesMet / Math.max(1, objectives.length)) * 100}%` }} />
                    </div>
                    <Btn tone="acid" onClick={() => { audio.play("success"); setBeat("crafting"); }}>
                      {objectivesMet === objectives.length ? "✓ to the crafting bench →" : "continue to crafting →"}
                    </Btn>
                  </div>
                </div>
                <ul className="mb-3 grid gap-1.5 sm:grid-cols-2">
                  {objectives.map((o) => {
                    const done = !!discoveries[o.id];
                    return (
                      <li
                        key={o.id}
                        className={`rounded-lg border px-2.5 py-1.5 text-[12px] leading-snug transition-all ${
                          done ? "border-acid-400/50 bg-acid-400/10 text-acid-400" : "border-white/12 bg-black/25 text-parchment-100/75"
                        }`}
                      >
                        <span className="eq mr-1">{done ? "✓" : "○"}</span>
                        {o.text}
                      </li>
                    );
                  })}
                </ul>
                <div className="space-y-2">
                  {chapter.discovery.sims.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {chapter.discovery.sims.map((s, i) => (
                        <Btn key={s.id + (s.variant ?? "")} small tone={simTab === i ? "spark" : "ghost"} active={simTab === i} onClick={() => setSimTab(i)}>
                          ◉ {s.title}
                        </Btn>
                      ))}
                    </div>
                  )}
                  {(() => {
                    const s = chapter.discovery.sims[Math.min(simTab, chapter.discovery.sims.length - 1)];
                    if (!s) return null;
                    return (
                      <div key={s.id + (s.variant ?? "")} className="space-y-1">
                        <p className="text-[11.5px] leading-snug text-parchment-200/60">
                          <span className="font-display text-[12.5px] font-bold text-parchment-50">{s.title}</span> · {s.why}
                        </p>
                        <SimHost id={s.id} variant={s.variant} onGoal={recordGoal} />
                      </div>
                    );
                  })()}
                </div>
              </div>
              <MacroMicroLens
                compact
                macro={chapter.crisis.slice(0, 150) + "…"}
                symbolic={chapter.equations.slice(0, 3).map((e) => e.eq).join("   ·   ")}
                micro={chapter.discovery.sims.map((s) => s.why).join(" ")}
              />
            </div>
          )}

          {/* ── BEAT 3 · CRAFTING ── */}
          {beat === "crafting" && (
            <div className="space-y-3">
              <DialogueStage sceneTitle="Beat 3 · Crafting / Synthesis Puzzle" lines={chapter.crafting.intro} exitLabel="to the bench ↓" onDone={() => undefined} />
              <CraftingPuzzle
                key={chapter.id + JSON.stringify(chapter.crafting.puzzle).length}
                puzzle={chapter.crafting.puzzle}
                title={`${chapter.crafting.puzzle.kind.toUpperCase()} bench · Ch.${chapter.id}`}
                onComplete={(r) => {
                  setCraftTries(r.tries);
                  setBeat("arena");
                }}
              />
              <div className="panel rounded-2xl p-3">
                <Btn tone="ghost" onClick={() => setBeat("arena")}>
                  skip / retry later → enter the Mastery Arena
                </Btn>
              </div>
            </div>
          )}

          {/* ── BEAT 4 · ARENA ── */}
          {beat === "arena" && (
            <div className="space-y-3">
              <DialogueStage sceneTitle="Beat 4 · Scaffolded Mastery Arena" lines={chapter.arena.intro} exitLabel="first problem ↓" onDone={() => undefined} />
              <ArenaModal
                title={`Mastery Arena · Ch.${chapter.id} ${chapter.title}`}
                subtitle={craftTries > 0 ? `Crafting bench cleared in ${craftTries} attempt(s). Procedurally randomised — every replay is a new set of numbers.` : "Procedurally randomised — every replay is a new set of numbers."}
                templates={arenaProblems}
                seed={seed}
                strictSigFigs={strictSigFigs}
                initial={arenaSnapshot}
                onProgress={setArenaSnapshot}
                onExit={() => setBeat("crafting")}
                onFinish={(r) => {
                  setArena(r);
                  audio.play("levelup");
                  setBeat("boss");
                }}
              />
            </div>
          )}

          {/* ── BEAT 5 · BOSS ── */}
          {beat === "boss" && (
            <div className="space-y-3">
              {!bossDone ? (
                <>
                  {bossStage === 0 && (
                    <div className="panel relative overflow-hidden rounded-2xl border-vex-400/40">
                      <div className="scanline pointer-events-none absolute inset-0" />
                      <div className="relative p-3">
                        <h3 className="font-display text-base font-bold uppercase tracking-widest text-vex-400">
                          {chapter.boss.title}
                        </h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-parchment-100/85">{chapter.boss.mystery}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="eq rounded border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[11px] text-gold-400">
                            reward: {chapter.boss.reward}
                          </span>
                          <span className="eq rounded border border-white/15 bg-black/30 px-2 py-0.5 text-[11px] text-parchment-200/70">
                            {chapter.boss.stages.filter((s) => s.kind !== "dialogue").length} verification stages
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {!bossIntroSeen && (
                    <DialogueStage
                      sceneTitle="Beat 5 · The confrontation"
                      lines={chapter.boss.intro}
                      exitLabel="face the first stage →"
                      onDone={() => setBossIntroSeen(true)}
                    />
                  )}

                  {bossIntroSeen && stage?.kind === "dialogue" && (
                    <DialogueStage
                      sceneTitle={`Beat 5 · Boss stage ${bossStage + 1}`}
                      lines={stage.lines}
                      exitLabel="next stage →"
                      onDone={() => setBossStage((b) => b + 1)}
                    />
                  )}

                  {bossIntroSeen && stage?.kind === "problem" && (
                    <BossProblem
                      key={bossStage}
                      label={stage.label}
                      template={stage.template}
                      seed={seed + bossStage * 131}
                      strictSigFigs={strictSigFigs}
                      onDone={(ok) => advanceBossStage(ok)}
                    />
                  )}

                  {bossIntroSeen && stage?.kind === "puzzle" && (
                    <div className="space-y-2">
                      <div className="panel rounded-2xl px-3 py-2">
                        <span className="eq text-[11px] uppercase tracking-widest text-gold-400">{stage.label}</span>
                      </div>
                      <CraftingPuzzle
                        key={`boss-${bossStage}`}
                        puzzle={stage.puzzle}
                        title={stage.label}
                        onComplete={() => advanceBossStage(true)}
                      />
                      <Btn tone="ghost" onClick={() => advanceBossStage(false)}>
                        skip stage (mastery will drop) →
                      </Btn>
                    </div>
                  )}

                  <div className="panel flex flex-wrap items-center gap-2 rounded-2xl px-3 py-2">
                    <span className="text-[11px] uppercase tracking-widest text-parchment-200/50">boss progress</span>
                    <div className="flex gap-1">
                      {chapter.boss.stages.map((_, i) => (
                        <span
                          key={i}
                          className={`h-2 w-6 rounded-full ${i < bossStage ? "bg-acid-400" : i === bossStage ? "bg-gold-400" : "bg-white/15"}`}
                        />
                      ))}
                    </div>
                    <Btn tone="ghost" small onClick={() => finish(false)}>
                      retreat to the map (partial credit)
                    </Btn>
                  </div>
                </>
              ) : (
                <>
                  <DialogueStage
                    sceneTitle="Beat 5 · Breakthrough"
                    lines={chapter.boss.outro}
                    exitLabel="claim the invention ★"
                    onDone={() => {
                      const needed = chapter.boss.stages.filter((x) => x.kind !== "dialogue").length;
                      setBeat("done");
                      finish(Object.values(bossSolved).filter(Boolean).length >= needed);
                    }}
                  />
                </>
              )}
            </div>
          )}

          {/* ── COMPLETE ── */}
          {beat === "done" && (
            <div className="panel relative overflow-hidden rounded-2xl">
              <Celebration chapter={chapter} onExit={onExit} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ── boss problem wrapper ── */
function BossProblem({
  label,
  template,
  seed,
  strictSigFigs,
  onDone,
}: {
  label: string;
  template: ProblemTemplate;
  seed: number;
  strictSigFigs: boolean;
  onDone: (solved: boolean) => void;
}) {
  const [problem, setProblem] = useState<GeneratedProblem>(() => instantiate(template, seed));
  const [variant, setVariant] = useState(0);
  return (
    <div className="space-y-2">
      <div className="panel flex flex-wrap items-center gap-2 rounded-2xl px-3 py-2">
        <span className="eq text-[11px] uppercase tracking-widest text-gold-400">{label}</span>
        {variant > 0 && <span className="eq text-[10px] text-spark-300">variant #{variant}</span>}
      </div>
      <ArenaModal
        key={variant}
        compact
        title={`BOSS · ${problem.title}`}
        subtitle={problem.skill}
        templates={[template]}
        seed={seed + variant * 7717}
        strictSigFigs={strictSigFigs}
        onFinish={(r) => onDone(r.correct > 0)}
      />
      <Btn
        tone="ghost"
        onClick={() => {
          setVariant((v) => v + 1);
          setProblem(instantiate(template, seed + (variant + 1) * 7717));
        }}
      >
        ↻ regenerate this stage with new numbers
      </Btn>
    </div>
  );
}

/* ── celebration / synthesis animation ── */
function Celebration({ chapter, onExit }: { chapter: Chapter; onExit: () => void }) {
  return (
    <div className="relative p-5 text-center">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 26 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              background: ["#37cdf2", "#b6f24c", "#ffcf5c", "#ff8a4c", "#7dff8a"][i % 5],
              animation: `floaty ${3 + (i % 5)}s ease-in-out ${i * 0.08}s infinite`,
              opacity: 0.75,
            }}
          />
        ))}
      </div>
      <div className="a-slam relative text-5xl">{chapter.invention.icon}</div>
      <h3 className="relative mt-2 font-display text-xl font-bold text-gold-400 text-shadow-glow">
        INVENTION UNLOCKED
      </h3>
      <p className="relative mx-auto mt-1 max-w-xl font-display text-base font-semibold text-parchment-50">
        {chapter.invention.name}
      </p>
      <p className="relative mx-auto mt-1 max-w-xl text-[13px] leading-relaxed text-parchment-200/75">
        {chapter.invention.desc}
      </p>
      <div className="relative mt-3 flex flex-wrap justify-center gap-1.5">
        {chapter.elementBadges.map((b) => (
          <span key={b} className="a-floaty rounded-full border border-gold-400/50 bg-gold-400/12 px-2.5 py-1 text-[12px] font-bold text-gold-400">
            🏅 {b}
          </span>
        ))}
      </div>
      <div className="relative mt-4 flex justify-center gap-2">
        <Btn tone="acid" onClick={onExit}>
          ⌂ return to the Civilization Blueprint
        </Btn>
      </div>
      <p className="relative mt-2 text-[11px] text-parchment-200/45">
        The settlement upgrades automatically — every completed chapter lights up on the map.
      </p>
    </div>
  );
}

/* ── always-available chapter reference panel ── */
function ChapterReference({ chapter }: { chapter: Chapter }) {
  const [sec, setSec] = useState<"sections" | "equations" | "vocab" | "traps">("sections");
  return (
    <div className="panel rounded-2xl p-3">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {(["sections", "equations", "vocab", "traps"] as const).map((s) => (
          <Btn key={s} small tone={sec === s ? "spark" : "ghost"} active={sec === s} onClick={() => setSec(s)}>
            {s === "sections" ? `textbook sections (${chapter.sections.length})` : s === "equations" ? `core equations (${chapter.equations.length})` : s === "vocab" ? `vocabulary (${chapter.vocab.length})` : `conceptual traps (${chapter.traps.length})`}
          </Btn>
        ))}
      </div>
      {sec === "sections" && (
        <ol className="grid gap-1 sm:grid-cols-2">
          {chapter.sections.map((s) => (
            <li key={s} className="rounded border border-white/10 bg-black/25 px-2 py-1 text-[12px] text-parchment-100/80">
              {s}
            </li>
          ))}
        </ol>
      )}
      {sec === "equations" && (
        <div className="grid gap-1.5 sm:grid-cols-2">
          {chapter.equations.map((e) => (
            <div key={e.eq + e.name} className="rounded-lg border border-spark-400/25 bg-spark-400/6 px-2.5 py-1.5">
              <div className="eq text-[13px] font-bold text-spark-300">{e.eq}</div>
              <div className="text-[11px] font-semibold text-parchment-50">{e.name}</div>
              <div className="text-[11.5px] leading-snug text-parchment-200/70">{e.note}</div>
            </div>
          ))}
        </div>
      )}
      {sec === "vocab" && (
        <div className="grid gap-1 sm:grid-cols-2">
          {chapter.vocab.map((v) => (
            <div key={v.term} className="rounded border border-white/10 bg-black/25 px-2 py-1">
              <span className="text-[12px] font-bold text-gold-400">{v.term}</span>
              <span className="text-[12px] text-parchment-100/80"> — {v.def}</span>
            </div>
          ))}
        </div>
      )}
      {sec === "traps" && (
        <ul className="grid gap-1 sm:grid-cols-2">
          {chapter.traps.map((t) => (
            <li key={t} className="rounded border border-vex-400/30 bg-vex-400/8 px-2 py-1 text-[12px] leading-snug text-parchment-100/85">
              <span className="mr-1 text-vex-400">⚠</span>
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
