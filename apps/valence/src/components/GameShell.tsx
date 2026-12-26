"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Checkpoint, GameState, Line, ProblemTemplate } from "@/data/chapters/types";
import { CHAPTERS, isUnlocked, mergeProgress, nextPlayable } from "@/data/chapters";
import { SIM_META } from "@/data/sims";
import { audio } from "@/engine/audio";
import { fx } from "@/engine/fx";
import { platform } from "@/platform/bridge";
import { emptyProgress, exportState, freshState, importState, loadFromServer, loadState, masteryTier, persistState, rankFor, syncToServer, weakestChapters } from "@/engine/save";
import { TechTreeMap } from "./TechTreeMap";
import { ChapterRunner, type ChapterOutcome } from "./ChapterRunner";
import { AnimationObservatory } from "./AnimationObservatory";
import { CodexDrawer } from "./CodexDrawer";
import { ArenaModal } from "./ArenaModal";
import { DialogueStage, Portrait } from "./DialogueStage";
import { Btn } from "./sims/common";

type View = "intro" | "map" | "chapter" | "observatory" | "sprint" | "alert" | "hall";

export interface CloudSave {
  codename: string;
  xp: number;
  rank: string;
  chaptersCompleted: number;
  updatedAt: string | Date | null;
}

const PREMISE: Line[] = [
  { s: "narrator" as const, t: "They called it the White Equilibrium. A pulse with no sound, no fire, no bodies. It froze industry, shattered high-purity alloys, corrupted every pharmaceutical, neutralised the grids and erased the backups.", e: "grim" },
  { s: "narrator" as const, t: "Humanity fell back to mud, charcoal and superstition. And into that silence walked the ORDER OF PHLOGISTON — hoarding the surviving artifacts, teaching distorted pseudo-science, keeping every village dependent and afraid." },
  { s: "narrator" as const, t: "You wake in a collapsed university basement. In your hands: a cracked Solar Field Slate, and one surviving page of an ancient textbook — Chemistry, 15th International Student Edition." },
  { s: "kira" as const, t: "Oh good, you're conscious! I'm Kira. That page is worth more than every blessed relic the Order owns, because it tells us how to ASK the world questions it has to answer.", e: "hype" },
  { s: "bram" as const, t: "I'm Bram. I have a hammer, a stone crucible and no patience for jargon. If you can make clean water and hot metal, I'll carry your gear anywhere.", e: "calm" },
  { s: "kira" as const, t: "Then that's the plan: rebuild civilization one chemically verified breakthrough at a time. From a stone crucible to fusion, semiconductors, anticancer drugs and the DNA vault. Magic is just chemistry before you zoom in!", e: "hype" },
  { s: "narrator" as const, t: "Twenty-five chapters. Five era arcs. Every mechanism discovered through an animation before you are ever asked to memorise a rule." },
];

export function GameShell({ cloudSaves }: { cloudSaves: CloudSave[] }) {
  const [state, setState] = useState<GameState>(() => freshState());
  const [view, setView] = useState<View>("intro");
  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [codexOpen, setCodexOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [synced, setSynced] = useState(false);
  const [sprintMode, setSprintMode] = useState<"chapter" | "gauntlet">("gauntlet");
  const [sprintChapter, setSprintChapter] = useState(1);
  const [sprintSet, setSprintSet] = useState<ProblemTemplate[] | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [run, setRun] = useState(0);
  const native = platform().native;

  /* ── boot ── */
  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    audio.setMuted(loaded.settings.muted);
    if (loaded.codename || loaded.xp > 0 || loaded.reviewedIds.includes("intro")) {
      setView("map");
      setActiveChapter(nextPlayable(loaded));
    }
    const today = new Date().toISOString().slice(0, 10);
    if (loaded.streak.lastDay !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      setState((s) => ({
        ...s,
        streak: { days: loaded.streak.lastDay === yesterday ? loaded.streak.days + 1 : 1, lastDay: today },
      }));
    }
    // unlock the audio context on first interaction
    const unlock = () => audio.unlock();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const save = useCallback((next: GameState) => {
    setState(next);
    persistState(next);
  }, []);

  const patch = useCallback(
    (fn: (s: GameState) => GameState) => {
      setState((prev) => {
        const next = fn(prev);
        persistState(next);
        return next;
      });
    },
    [],
  );

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    fx.haptics = state.settings.haptics;
    fx.motion = !state.settings.reducedFx;
  }, [state.settings.haptics, state.settings.reducedFx]);

  /* ── Android back button: close overlays, then return to the map, then minimise ── */
  useEffect(
    () =>
      platform().onBack(() => {
        if (menuOpen) setMenuOpen(false);
        else if (codexOpen) setCodexOpen(false);
        else if (view !== "map" && view !== "intro") setView("map");
        else return false;
        return true;
      }),
    [menuOpen, codexOpen, view],
  );

  const leaveIntro = useCallback(() => {
    patch((s) => (s.reviewedIds.includes("intro") ? s : { ...s, reviewedIds: [...s.reviewedIds, "intro"] }));
    setView("map");
  }, [patch]);

  const saveCheckpoint = useCallback(
    (id: number, c: Checkpoint) => patch((s) => ({ ...s, checkpoints: { ...s.checkpoints, [id]: c } })),
    [patch],
  );

  const dropCheckpoint = useCallback(
    (id: number) =>
      patch((s) => {
        const checkpoints = { ...s.checkpoints };
        delete checkpoints[id];
        return { ...s, checkpoints };
      }),
    [patch],
  );

  /* ── keyboard shortcuts ── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") { setCodexOpen(false); return; }
      const k = e.key.toLowerCase();
      if (k === "c") { setCodexOpen((v) => !v); audio.play("ui"); }
      if (k === "o") { setView((v) => (v === "observatory" ? "map" : "observatory")); audio.play("ui"); }
      if (k === "m") { setView("map"); audio.play("ui"); }
      if (k === "s") { setView((v) => (v === "sprint" ? "map" : "sprint")); audio.play("ui"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onChapterFinish = useCallback(
    (o: ChapterOutcome) => {
      dropCheckpoint(o.progress.chapterId);
      patch((s) => {
        const prev = s.chapters[o.progress.chapterId] ?? emptyProgress(o.progress.chapterId);
        const merged = mergeProgress(prev, o.progress);
        const badges = Array.from(new Set([...s.badges, ...CHAPTERS.find((c) => c.id === o.progress.chapterId)!.elementBadges]));
        const inventions = s.inventions.includes(o.invention) ? s.inventions : [...s.inventions, o.invention];
        return {
          ...s,
          xp: s.xp + o.xp,
          badges,
          inventions,
          chapters: { ...s.chapters, [o.progress.chapterId]: merged },
        };
      });
      const rank = rankFor(state.xp + o.xp);
      flash(`+${o.xp} XP · ${o.invention} · rank ${rank.icon} ${rank.name}`);
      audio.play("triumph");
      window.setTimeout(() => setView("map"), 1200);
    },
    [dropCheckpoint, flash, patch, state.xp],
  );

  const rank = rankFor(state.xp);
  const completedCount = CHAPTERS.filter((c) => state.chapters[c.id]?.completed).length;
  const totalStars = Object.values(state.chapters).reduce((a, c) => a + (c.stars ?? 0), 0);
  const weak = useMemo(() => weakestChapters(state, 3), [state]);

  /* ── daily emergency alert (spaced repetition) ── */
  const alertTemplates = useMemo<ProblemTemplate[]>(() => {
    const pool: ProblemTemplate[] = [];
    const chapters = weak.length ? weak : [nextPlayable(state)];
    chapters.forEach((cid) => {
      const ch = CHAPTERS.find((c) => c.id === cid);
      if (ch) pool.push(...ch.arena.problems.slice(0, 3));
    });
    return pool.slice(0, 6);
  }, [weak, state]);

  const startSprint = useCallback(() => {
    if (sprintMode === "chapter") {
      const ch = CHAPTERS.find((c) => c.id === sprintChapter);
      setSprintSet(ch ? [...ch.arena.problems] : null);
    } else {
      const unlocked = CHAPTERS.filter((c) => isUnlocked(state, c.id) || state.chapters[c.id]?.completed);
      const pool = unlocked.length ? unlocked : CHAPTERS.slice(0, 4);
      const out: ProblemTemplate[] = [];
      for (let i = 0; i < 10; i++) {
        const ch = pool[Math.floor(Math.random() * pool.length)];
        const t = ch.arena.problems[Math.floor(Math.random() * ch.arena.problems.length)];
        out.push(t);
      }
      setSprintSet(out);
    }
    audio.play("boss");
  }, [sprintChapter, sprintMode, state]);

  const go = (v: View) => {
    setMenuOpen(false);
    setView(v);
  };

  const toggle = (key: "muted" | "strictSigFigs" | "storyMode" | "haptics" | "reducedFx") => {
    if (key === "muted") audio.setMuted(!state.settings.muted);
    patch((s) => ({ ...s, settings: { ...s.settings, [key]: !s.settings[key] } }));
  };

  const navButtons = () => (
    <>
      <Btn tone={view === "map" ? "spark" : "ghost"} small active={view === "map"} onClick={() => go("map")}>🗺 Blueprint</Btn>
      <Btn tone={view === "observatory" ? "spark" : "ghost"} small active={view === "observatory"} onClick={() => go("observatory")}>🔭 Observatory</Btn>
      <span className="hidden xl:contents">
        <Btn tone="acid" small onClick={() => setCodexOpen(true)}>📚 Codex</Btn>
      </span>
      <Btn tone={view === "sprint" ? "ember" : "ghost"} small active={view === "sprint"} onClick={() => go("sprint")}>⚡ Exam Sprint</Btn>
      <Btn tone="ghost" small onClick={() => { audio.play("geiger"); go("alert"); }}>🚨 Daily Alert</Btn>
      <Btn tone="ghost" small onClick={() => go("hall")}>🏛 {native ? "Records" : "Hall"}</Btn>
      <Btn tone={state.settings.muted ? "ember" : "ghost"} small onClick={() => toggle("muted")}>
        {state.settings.muted ? "🔇 sound off" : "🔊 sound on"}
      </Btn>
      <Btn tone={state.settings.haptics ? "ghost" : "ember"} small onClick={() => toggle("haptics")}>
        📳 haptics {state.settings.haptics ? "on" : "off"}
      </Btn>
      <Btn tone={state.settings.reducedFx ? "ember" : "ghost"} small onClick={() => toggle("reducedFx")}>
        ✨ effects {state.settings.reducedFx ? "reduced" : "full"}
      </Btn>
      <Btn tone={state.settings.strictSigFigs ? "ember" : "ghost"} small active={state.settings.strictSigFigs} onClick={() => toggle("strictSigFigs")}>
        sig-figs {state.settings.strictSigFigs ? "strict" : "±1.5%"}
      </Btn>
      <Btn tone="ghost" small onClick={() => toggle("storyMode")}>
        {state.settings.storyMode ? "📖 story mode" : "🎯 free access"}
      </Btn>
      {!native && (
        <Btn
          tone="ghost"
          small
          onClick={async () => {
            const ok = await syncToServer(state);
            setSynced(ok);
            flash(ok ? `Cloud vault synced for ${state.codename || "anonymous"}` : "Cloud sync unavailable — local save intact");
          }}
        >
          ☁ {synced ? "synced" : "sync"}
        </Btn>
      )}
    </>
  );

  /* ══════════════════════ render ══════════════════════ */

  return (
    <div className="safe-shell min-h-screen pb-10">
      {/* ── HUD ── */}
      <header className="safe-top sticky top-0 z-40 border-b border-white/10 bg-obsidian-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2 px-3 py-2">
          <button type="button" onClick={() => { audio.play("glass"); setView("map"); }} className="flex items-center gap-2 text-left">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-spark-400/50 bg-spark-400/10 font-display text-[13px] font-bold text-spark-300 glow-spark">
              V
            </span>
            <span className="hidden sm:block">
              <span className="block font-display text-[12.5px] font-bold uppercase tracking-[0.16em] text-parchment-50">
                Project: Valence
              </span>
              <span className="block text-[9.5px] uppercase tracking-widest text-parchment-200/45">
                Chronicle of the Science Kingdom
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-2 py-1">
            <span className="text-base leading-none">{rank.icon}</span>
            <div>
              <div className="max-w-[140px] truncate text-[10px] font-bold uppercase tracking-wider text-parchment-50">
                {state.codename || "rebuilder"}
              </div>
              <div className="eq text-[9.5px] text-parchment-200/55">
                {state.xp} XP · {completedCount}/{CHAPTERS.length} · ★{totalStars} · 🔥{state.streak.days}d
              </div>
            </div>
          </div>

          <nav className="ml-auto hidden flex-wrap items-center gap-1.5 xl:flex">{navButtons()}</nav>
          <nav className="ml-auto flex items-center gap-1.5 xl:hidden">
            <Btn tone="acid" small onClick={() => setCodexOpen(true)}>📚 Codex</Btn>
            <Btn tone={menuOpen ? "spark" : "ghost"} small active={menuOpen} onClick={() => setMenuOpen((v) => !v)}>☰ Menu</Btn>
          </nav>
        </div>
        {menuOpen && (
          <nav className="a-slide grid max-h-[60dvh] grid-cols-2 gap-2 overflow-y-auto border-t border-white/10 p-3 sm:grid-cols-4 xl:hidden">
            {navButtons()}
          </nav>
        )}
      </header>

      <main id="game-main" className="mx-auto max-w-[1500px] px-3 pt-3">
        <div key={view} className="view-in space-y-3">
        {view === "intro" && (
          <div className="space-y-3">
            <DialogueStage
              sceneTitle="PROLOGUE · The White Equilibrium"
              lines={PREMISE}
              exitLabel="enter the Science Kingdom →"
              onDone={leaveIntro}
            />
            <div className="panel-warm rounded-2xl p-4">
              <h2 className="font-display text-base font-bold text-parchment-50">Register your codename</h2>
              <p className="mt-1 text-[12.5px] text-parchment-200/70">
                Your progress saves to this device automatically — no account and no connection needed.
                Export or import it as JSON at any time.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  value={state.codename}
                  onChange={(e) => patch((s) => ({ ...s, codename: e.target.value.slice(0, 24) }))}
                  placeholder="e.g. Tala-of-the-Glasshouse"
                  className="eq w-64 rounded-lg border border-white/20 bg-black/50 px-3 py-2 text-[14px] text-parchment-50 outline-none focus:border-spark-400/70"
                />
                <Btn tone="acid" onClick={() => { audio.play("triumph"); leaveIntro(); }}>▶ begin Chapter 1</Btn>
              </div>
            </div>
          </div>
        )}

        {view === "map" && (
          <div className="space-y-3">
            <div className="panel flex flex-wrap items-center gap-3 rounded-2xl p-3">
              <Portrait speaker="kira" emotion="hype" size={56} />
              <p className="min-w-[240px] flex-1 text-[13px] leading-relaxed text-parchment-100/85">
                {completedCount === 0
                  ? "Start at Chapter 1 — the Measurement Bench. Everything else in this kingdom is built on numbers that mean something."
                  : completedCount < CHAPTERS.length
                    ? `Next crisis: Chapter ${nextPlayable(state)} — ${CHAPTERS.find((c) => c.id === nextPlayable(state))?.title}. The blueprint lights up as you build.`
                    : "Every chapter verified. The Science Kingdom stands. Replay any chapter for Gold or Diamond mastery, or run Exam Sprint gauntlets."}
              </p>
              <Btn tone="acid" onClick={() => { setActiveChapter(nextPlayable(state)); setView("chapter"); audio.play("boss"); }}>
                ▶ {completedCount === 0 ? "begin" : "continue"} Ch.{nextPlayable(state)}
              </Btn>
            </div>

            <TechTreeMap state={state} onOpen={(id) => { setActiveChapter(id); setView("chapter"); }} />

            <div className="panel rounded-2xl p-3">
              <h3 className="mb-2 font-display text-[12px] font-bold uppercase tracking-widest text-parchment-200/60">
                Settlement upgrades · {state.inventions.length}/{CHAPTERS.length} inventions built
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {CHAPTERS.map((c) => {
                  const built = state.inventions.includes(c.invention.name);
                  const tier = masteryTier(state.chapters[c.id]);
                  return (
                    <span
                      key={c.id}
                      title={`${c.title} — ${c.invention.desc}`}
                      className={`rounded-lg border px-2 py-1 text-[11px] transition-all ${built ? "" : "opacity-45"}`}
                      style={{ borderColor: built ? tier.color : "rgba(255,255,255,0.12)", color: built ? tier.color : "#8d7551" }}
                    >
                      {c.invention.icon} {built ? c.invention.name : `Ch.${c.id} ???`}
                    </span>
                  );
                })}
              </div>
            </div>

            <SaveBar
              state={state}
              onExport={async () => {
                try {
                  const name = (state.codename || "anonymous").replace(/[^a-z0-9_-]+/gi, "-");
                  await platform().exportFile(`valence-save-${name}.json`, exportState(state));
                  flash("Save exported as JSON");
                } catch {
                  flash("Export cancelled");
                }
              }}
              onImport={async (file) => {
                const text = await file.text();
                const parsed = importState(text);
                if (parsed) { save(parsed); audio.setMuted(parsed.settings.muted); flash(`Save imported for ${parsed.codename || "anonymous"}`); }
                else flash("That file is not a valid Valence save");
              }}
              onReset={() => { save(freshState()); setView("intro"); flash("Chronicle reset — the basement is empty again"); }}
              onLoadCloud={async () => {
                const remote = await loadFromServer(state.codename || "anonymous");
                if (remote) { save(remote); flash(`Cloud save restored for ${remote.codename}`); }
                else flash("No cloud save found for that codename");
              }}
            />
          </div>
        )}

        {view === "chapter" && (
          <ChapterRunner
            key={`${activeChapter}-${run}`}
            checkpoint={state.checkpoints[activeChapter]}
            onCheckpoint={(c) => saveCheckpoint(activeChapter, c)}
            onRestart={() => { dropCheckpoint(activeChapter); setRun((r) => r + 1); }}
            chapter={CHAPTERS.find((c) => c.id === activeChapter)!}
            priorProgress={state.chapters[activeChapter]}
            strictSigFigs={state.settings.strictSigFigs}
            onFinish={onChapterFinish}
            onExit={() => setView("map")}
          />
        )}

        {view === "observatory" && (
          <AnimationObservatory
            unlockedChapters={CHAPTERS.filter((c) => isUnlocked(state, c.id) || state.chapters[c.id]?.completed).map((c) => c.id)}
            onClose={() => setView("map")}
          />
        )}

        {view === "sprint" && (
          <div className="space-y-3">
            <div className="panel rounded-2xl p-4">
              <h2 className="font-display text-lg font-bold text-parchment-50">⚡ Exam Sprint / Boss Rush</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-parchment-200/70">
                Skip the story and go straight at exam-grade problems. Sprint a single chapter, or run a randomised
                mixed-chapter gauntlet of ten problems drawn from everything you have unlocked. The 3-tier hint ladder
                and procedural randomisation stay exactly as they are in Story Mode.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Btn tone={sprintMode === "gauntlet" ? "ember" : "ghost"} active={sprintMode === "gauntlet"} onClick={() => setSprintMode("gauntlet")}>
                  🎲 mixed gauntlet (10 problems)
                </Btn>
                <Btn tone={sprintMode === "chapter" ? "ember" : "ghost"} active={sprintMode === "chapter"} onClick={() => setSprintMode("chapter")}>
                  🎯 single chapter
                </Btn>
                {sprintMode === "chapter" && (
                  <select
                    value={sprintChapter}
                    onChange={(e) => setSprintChapter(parseInt(e.target.value, 10))}
                    className="rounded-lg border border-white/20 bg-black/50 px-2 py-1.5 text-[12.5px] text-parchment-50 outline-none"
                  >
                    {CHAPTERS.map((c) => (
                      <option key={c.id} value={c.id}>
                        Ch.{c.id} — {c.title}
                      </option>
                    ))}
                  </select>
                )}
                <Btn tone="acid" onClick={startSprint}>▶ start sprint</Btn>
                <Btn tone="ghost" onClick={() => { setSprintSet(null); setView("map"); }}>✕ back</Btn>
              </div>
              <div className="mt-3 grid gap-1.5 sm:grid-cols-3">
                {["Chapter Mastery Heatmap", "Procedural randomisation", "Strict Sig-Fig Mode"].map((f) => (
                  <span key={f} className="rounded border border-white/10 bg-black/25 px-2 py-1 text-[11px] text-parchment-200/65">
                    ✓ {f}
                  </span>
                ))}
              </div>
            </div>

            {sprintSet && (
              <ArenaModal
                title={`EXAM SPRINT · ${sprintMode === "gauntlet" ? "mixed-chapter gauntlet" : `Ch.${sprintChapter} ${CHAPTERS.find((c) => c.id === sprintChapter)?.title ?? ""}`}`}
                subtitle="No story, no mercy — but the hint ladder is still here."
                templates={sprintSet}
                seed={Math.floor(Math.random() * 1e6)}
                strictSigFigs={state.settings.strictSigFigs}
                onExit={() => setSprintSet(null)}
                onFinish={(r) => {
                  patch((s) => {
                    const ch = s.chapters[sprintChapter] ?? emptyProgress(sprintChapter);
                    return {
                      ...s,
                      xp: s.xp + Math.round(r.masteryPct * 1.4),
                      chapters: sprintMode === "chapter" ? { ...s.chapters, [sprintChapter]: { ...ch, attempts: ch.attempts + r.attempted, correct: ch.correct + r.correct, masteryPct: Math.max(ch.masteryPct, r.masteryPct) } } : s.chapters,
                    };
                  });
                  flash(`Sprint complete · mastery ${r.masteryPct}% · +${Math.round(r.masteryPct * 1.4)} XP`);
                  setSprintSet(null);
                }}
              />
            )}

            <MasteryHeatmap state={state} />
          </div>
        )}

        {view === "alert" && (
          <div className="space-y-3">
            <div className="panel border-vex-400/40 rounded-2xl p-4">
              <h2 className="font-display text-lg font-bold text-vex-400">🚨 Daily Emergency Alert</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-parchment-200/75">
                Two-minute spaced-repetition drill. It pulls the chapters where your first-try accuracy is weakest and
                re-fires their hardest problems with fresh numbers — the retention engine that keeps Arc I alive while
                you are fighting in Arc IV.
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(weak.length ? weak : [nextPlayable(state)]).map((cid) => {
                  const c = CHAPTERS.find((x) => x.id === cid);
                  const prog = state.chapters[cid];
                  const acc = prog && prog.attempts ? Math.round((prog.correct / prog.attempts) * 100) : null;
                  return (
                    <span key={cid} className="rounded border border-vex-400/35 bg-vex-400/8 px-2 py-1 text-[11.5px] text-parchment-100/85">
                      Ch.{cid} {c?.title.slice(0, 28)}… {acc !== null ? `· ${acc}% first-pass` : "· new"}
                    </span>
                  );
                })}
              </div>
            </div>
            <ArenaModal
              title="DAILY EMERGENCY DRILL"
              subtitle={`${alertTemplates.length} problems · pulled from your weakest chapters · streak ${state.streak.days} day(s)`}
              templates={alertTemplates}
              seed={Math.floor(Date.now() / 86400000)}
              strictSigFigs={state.settings.strictSigFigs}
              onExit={() => setView("map")}
              onFinish={(r) => {
                patch((s) => ({ ...s, xp: s.xp + Math.round(r.masteryPct * 0.8) }));
                flash(`Drill complete · ${r.correct}/${r.attempted} · +${Math.round(r.masteryPct * 0.8)} XP`);
                setView("map");
              }}
            />
          </div>
        )}

        {view === "hall" && (
          <div className="panel rounded-2xl p-4">
            <h2 className="font-display text-lg font-bold text-parchment-50">🏛 {native ? "Rebuilder Records" : "Hall of Rebuilders"}</h2>
            <p className="mt-1 text-[13px] text-parchment-200/70">
              {native
                ? "Your chronicle on this phone. The Android app is fully offline, so there is no online leaderboard."
                : "Cloud vault (PostgreSQL). Use sync in the menu to publish your chronicle under your codename."}
            </p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full border-collapse text-left">
                <thead className="bg-black/40">
                  <tr>
                    {["Rebuilder", "Rank", "XP", "Chapters", "Last seen"].map((h) => (
                      <th key={h} className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-parchment-200/55">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...cloudSaves, { codename: `${state.codename || "you"} (local)`, xp: state.xp, rank: rank.name, chaptersCompleted: completedCount, updatedAt: new Date(state.updatedAt) }]
                    .sort((a, b) => b.xp - a.xp)
                    .slice(0, 14)
                    .map((row, i) => (
                      <tr key={row.codename + i} className={`border-t border-white/5 ${row.codename.includes("local") ? "bg-spark-400/8" : ""}`}>
                        <td className="px-3 py-2 text-[12.5px] font-semibold text-parchment-50">{i + 1}. {row.codename}</td>
                        <td className="px-3 py-2 text-[12px] text-parchment-200/75">{row.rank}</td>
                        <td className="eq px-3 py-2 text-[12px] text-gold-400">{row.xp}</td>
                        <td className="eq px-3 py-2 text-[12px] text-parchment-200/75">{row.chaptersCompleted}/{CHAPTERS.length}</td>
                        <td className="eq px-3 py-2 text-[11px] text-parchment-200/50">
                          {row.updatedAt ? new Date(row.updatedAt).toLocaleString() : "—"}
                        </td>
                      </tr>
                    ))}
                  {!native && cloudSaves.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-3 text-[12px] text-parchment-200/50">
                        No cloud saves yet — you are the first rebuilder to reach the Hall.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      </main>

      {codexOpen && (
        <div onKeyDown={(e) => e.key === "Escape" && setCodexOpen(false)}>
          <CodexDrawer badges={state.badges} onClose={() => setCodexOpen(false)} />
        </div>
      )}

      {toast && (
        <div className="a-slam fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-xl border border-acid-400/60 bg-obsidian-900/95 px-4 py-2 text-[13px] font-semibold text-acid-400 shadow-[0_0_40px_-8px_rgba(182,242,76,0.6)]">
          {toast}
        </div>
      )}

      <footer className="mx-auto mt-6 max-w-[1500px] px-3 text-center text-[11px] leading-relaxed text-parchment-200/35">
        PROJECT: VALENCE — an interactive chronicle of Chemistry (15th International Student Edition), Chang &amp;
        Overby. {CHAPTERS.length} chapters · {SIM_META.length} simulation engines · procedurally randomised problems
        with a 3-tier hint ladder · no rule is ever asked of you before you have watched it happen.
        {!native && (
          <a href="/android" className="mt-1 block text-[13px] text-spark-300 underline">
            📱 Get the Android app
          </a>
        )}
      </footer>
    </div>
  );
}

/* ── save / export / import bar ── */
function SaveBar({
  state,
  onExport,
  onImport,
  onReset,
  onLoadCloud,
}: {
  state: GameState;
  onExport: () => void;
  onImport: (f: File) => void;
  onReset: () => void;
  onLoadCloud: () => void;
}) {
  return (
    <div className="panel rounded-2xl p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-[12px] font-bold uppercase tracking-widest text-parchment-200/60">
          Progress & Retention Engine
        </h3>
        <span className="eq text-[11px] text-parchment-200/45">
          last write {new Date(state.updatedAt).toLocaleString()}
        </span>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <Btn tone="spark" small onClick={onExport}>⬇ export JSON</Btn>
          <label className="cursor-pointer rounded-lg border border-spark-400/50 bg-black/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-spark-300 transition-all hover:bg-spark-400/15">
            ⬆ import JSON
            <input type="file" accept={platform().native ? "*/*" : "application/json"} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.currentTarget.value = ""; }} />
          </label>
          {!platform().native && <Btn tone="ghost" small onClick={onLoadCloud}>☁ pull cloud save</Btn>}
          <Btn tone="ember" small onClick={() => { if (window.confirm("Erase the entire chronicle? This cannot be undone.")) onReset(); }}>
            ⟲ reset
          </Btn>
        </div>
      </div>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
        <Tile k="Science rank" v={`${rankFor(state.xp).icon} ${rankFor(state.xp).name}`} sub={`${state.xp} XP${rankFor(state.xp).nextXp ? ` · next at ${rankFor(state.xp).nextXp}` : " · maximum rank"}`} />
        <Tile k="Element badges" v={`${state.badges.length} earned`} sub={state.badges.slice(0, 12).join(" ") || "complete chapters to earn them"} />
        <Tile k="Mastery heatmap" v={`${Object.values(state.chapters).filter((c) => c.completed).length}/${CHAPTERS.length} complete`} sub={Object.values(state.chapters).filter((c) => c.bossBeaten).length + " bosses broken"} />
        <Tile k="Review streak" v={`🔥 ${state.streak.days} day(s)`} sub={weakestChapters(state, 3).length ? `weakest: Ch.${weakestChapters(state, 3).join(", ")}` : "no weak chapters yet"} />
      </div>
    </div>
  );
}

function Tile({ k, v, sub }: { k: string; v: string; sub: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5">
      <div className="text-[9.5px] uppercase tracking-widest text-parchment-200/45">{k}</div>
      <div className="font-display text-[13px] font-bold text-parchment-50">{v}</div>
      <div className="eq truncate text-[10.5px] text-parchment-200/55" title={sub}>{sub}</div>
    </div>
  );
}

function MasteryHeatmap({ state }: { state: GameState }) {
  return (
    <div className="panel rounded-2xl p-3">
      <h3 className="mb-2 font-display text-[12px] font-bold uppercase tracking-widest text-parchment-200/60">
        Chapter Mastery Heatmap
      </h3>
      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10 lg:grid-cols-[repeat(13,minmax(0,1fr))]">
        {CHAPTERS.map((c) => {
          const prog = state.chapters[c.id];
          const tier = masteryTier(prog);
          const acc = prog && prog.attempts ? Math.round((prog.correct / prog.attempts) * 100) : 0;
          return (
            <div
              key={c.id}
              title={`Ch.${c.id} ${c.title} — ${tier.label}${prog ? ` · ${prog.masteryPct}% mastery · ${acc}% first-pass` : ""}`}
              className="rounded-lg border px-1.5 py-1 text-center"
              style={{ borderColor: tier.color + "88", background: `${tier.color}18` }}
            >
              <div className="eq text-[10px] font-bold" style={{ color: tier.color }}>{String(c.id).padStart(2, "0")}</div>
              <div className="text-[9px] leading-none" style={{ color: tier.color }}>
                {prog ? "★".repeat(prog.stars) || "·" : "—"}
              </div>
              <div className="eq text-[9px] text-parchment-200/50">{prog ? `${prog.masteryPct}%` : ""}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-[10.5px] text-parchment-200/55">
        {(["bronze", "silver", "gold", "diamond"] as const).map((t) => (
          <span key={t} className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded" style={{ background: { bronze: "#d08b52", silver: "#d7dfea", gold: "#ffcf5c", diamond: "#8ce8ff" }[t] }} />
            {t}
          </span>
        ))}
        
      </div>
    </div>
  );
}
