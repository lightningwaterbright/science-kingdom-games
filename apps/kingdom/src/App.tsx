import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Line, Progress } from "@/game/types";
import { ENEMIES } from "@/game/enemies";
import { ALL_QUESTIONS } from "@/game/questions";
import { ENDINGS, INTRO, ROOMS } from "@/game/story";
import { clearProgress, freshProgress, loadProgress, persistProgress } from "@/game/save";
import { audio, type Mood } from "@/game/audio";
import { PixelSprite } from "@/game/art";
import { Title, type SaveSummary } from "@/components/Title";
import { Dialogue, Heart } from "@/components/Dialogue";
import { Overworld } from "@/components/Overworld";
import { Battle, type BattleResult } from "@/components/Battle";
import { Codex } from "@/components/Codex";
import { StationMap } from "@/components/StationMap";

type Screen = "title" | "intro" | "field" | "battle" | "gameover" | "ending";
type EndingKey = keyof typeof ENDINGS;

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>("title");
  /** dialogue beats queued for the overworld: outro beat first, then the next intro */
  const [queue, setQueue] = useState<{ key: string; lines: Line[] }[]>([]);
  const opening = queue[0]?.lines ?? null;
  const [codexOpen, setCodexOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [endingKey, setEndingKey] = useState<EndingKey>("flawed");
  const unlocked = useRef(false);

  const room = ROOMS[Math.min(progress.room, ROOMS.length - 1)];
  const enemy = ENEMIES[room.enemyId];

  /* what the title screen is allowed to promise */
  const saveSummary = useMemo<SaveSummary | null>(() => {
    const started =
      progress.seen.length > 0 ||
      progress.room > 0 ||
      progress.spared.length > 0 ||
      progress.mended.length > 0 ||
      progress.formulas.length > 0 ||
      progress.learned.length > 0 ||
      progress.clarity > 0 ||
      progress.finished !== "none";
    if (!started) return null;
    return {
      floor: Math.min(progress.room + 1, ROOMS.length),
      total: ROOMS.length,
      spared: progress.spared.length,
      mended: progress.mended.length,
      formulas: progress.formulas.length,
      lost: progress.learned.length,
      finished: progress.finished !== "none",
    };
  }, [progress]);

  useEffect(() => {
    persistProgress(progress);
    audio.setMuted(progress.muted);
    audio.setVolume(progress.volume);
  }, [progress]);

  /* browsers require a gesture before audio exists */
  useEffect(() => {
    const unlock = () => {
      audio.unlock();
      if (!unlocked.current) {
        unlocked.current = true;
        audio.resumeDesired();
      }
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  /* every scene has its own cue; battles hand the mood to the Battle component */
  useEffect(() => {
    const roomMood: Record<string, Mood> = {
      basement: "basement",
      anchor: "cable",
      s1: "testFloor",
      s2a: "crystal",
      s2b: "crystal",
      s3: "thermal",
      s4: "corrosion",
      s5: "polymer",
      s6: "choir",
      s7: "corrosion",
    };
    const mood: Mood =
      screen === "title"
        ? "title"
        : screen === "gameover"
          ? "endingFlawed"
          : screen === "battle"
            ? enemy.id === "aris"
              ? "boss1"
              : "battle"
            : screen === "ending"
              ? endingKey === "teacher"
                ? "endingTrue"
                : endingKey === "equilibrium"
                  ? "endingQuiet"
                  : "endingFlawed"
              : roomMood[room.id] ?? "hub";
    if (progress.muted) {
      audio.stopMusic();
      return;
    }
    audio.startMusic(mood);
  }, [screen, enemy.id, room.id, endingKey, progress.muted]);

  /* M mutes from anywhere — title, battle, ending, even with a panel open */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        setProgress((p) => ({ ...p, muted: !p.muted }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* leaving the field closes the overlaid screens */
  useEffect(() => {
    if (screen !== "field") {
      setMapOpen(false);
      setCodexOpen(false);
    }
  }, [screen]);

  const patch = useCallback((fn: (p: Progress) => Progress) => setProgress((prev) => fn(prev)), []);

  const markSeen = useCallback(
    (key: string) =>
      setProgress((p) => (p.seen.includes(key) ? p : { ...p, seen: [...p.seen, key] })),
    [],
  );

  const advanceQueue = useCallback(() => {
    setQueue((q) => {
      const first = q[0];
      if (first) markSeen(first.key);
      return q.slice(1);
    });
  }, [markSeen]);

  /** leave the intro (or skip it): the room's own intro is queued if it is new */
  const finishIntro = useCallback(() => {
    markSeen("intro");
    setQueue(progress.seen.includes(room.id) ? [] : [{ key: room.id, lines: room.intro }]);
    setScreen("field");
  }, [markSeen, progress.seen, room.id, room.intro]);

  /* X skips the prologue, for anyone who has read it before */
  useEffect(() => {
    if (screen !== "intro") return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "x" || k === "escape" || k === "backspace") {
        e.preventDefault();
        finishIntro();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, finishIntro]);

  const startFresh = () => {
    clearProgress();
    // a new run is a new slate, not a new pair of ears
    setProgress((p) => ({ ...freshProgress(), muted: p.muted, volume: p.volume }));
    setQueue([]);
    setScreen("intro");
  };

  const continueRun = () => {
    if (progress.finished !== "none") {
      setEndingKey(progress.finished as EndingKey);
      setScreen("ending");
      return;
    }
    setQueue(progress.seen.includes(room.id) ? [] : [{ key: room.id, lines: room.intro }]);
    setScreen("field");
  };

  const onBattleFinish = (result: BattleResult) => {
    if (result.outcome === "dead") {
      setScreen("gameover");
      return;
    }
    const isLast = progress.room >= ROOMS.length - 1;
    const spared =
      result.outcome === "spare" && !progress.spared.includes(enemy.id) ? [...progress.spared, enemy.id] : progress.spared;
    const mended =
      result.outcome === "mend" && !progress.mended.includes(enemy.id) ? [...progress.mended, enemy.id] : progress.mended;
    const formulas =
      result.outcome === "spare" && enemy.spare.formula && !progress.formulas.includes(enemy.spare.formula)
        ? [...progress.formulas, enemy.spare.formula]
        : progress.formulas;
    const allies =
      result.outcome === "spare" && enemy.spare.ally && !progress.allies.includes(enemy.spare.ally)
        ? [...progress.allies, enemy.spare.ally]
        : progress.allies;
    const learned = Array.from(new Set([...progress.learned, ...result.learned]));

    let ending: EndingKey | null = null;
    if (isLast) {
      const allSpared = Object.keys(ENEMIES).every((id) => spared.includes(id));
      ending = mended.includes("aris") ? "equilibrium" : allSpared ? "teacher" : "flawed";
    }

    setProgress((p) => ({
      ...p,
      hp: Math.max(1, result.playerHp),
      items: result.items,
      spared,
      mended,
      formulas,
      allies,
      learned,
      clarity: Math.max(0, p.clarity + (result.outcome === "spare" ? 60 + result.correct * 5 : 25 + result.correct * 2) - result.wrong * 5),
      seen: p.seen.includes(enemy.id) ? p.seen : [...p.seen, enemy.id],
      finished: ending ?? p.finished,
    }));

    if (isLast) {
      setEndingKey(ending ?? "flawed");
      setScreen("ending");
      return;
    }
    const outroKey = `${room.id}:outro`;
    const showOutro = !progress.seen.includes(outroKey) && room.outro.length > 0;
    setQueue(showOutro ? [{ key: outroKey, lines: room.outro }] : []);
    setScreen("field");
  };

  const retry = () => {
    patch((p) => ({ ...p, hp: p.maxHp }));
    setScreen("field");
  };

  const onSave = () => patch((p) => ({ ...p, hp: p.maxHp }));

  const nextRoom = () => {
    if (progress.room >= ROOMS.length - 1) {
      setEndingKey("flawed");
      setScreen("ending");
      return;
    }
    const next = ROOMS[Math.min(ROOMS.length - 1, progress.room + 1)];
    patch((p) => ({ ...p, room: Math.min(ROOMS.length - 1, p.room + 1) }));
    setQueue(progress.seen.includes(next.id) ? [] : [{ key: next.id, lines: next.intro }]);
  };

  const stats = useMemo(() => {
    const total = Object.keys(ENEMIES).length;
    return {
      spared: progress.spared.length,
      mended: progress.mended.length,
      total,
      formulas: progress.formulas.length,
      lessons: progress.learned.length,
      lessonTotal: ALL_QUESTIONS.length,
    };
  }, [progress]);

  return (
    <div className="app">
      <div className="crt" />

      {screen === "title" && (
        <Title
          save={saveSummary}
          muted={progress.muted}
          onMute={() => patch((p) => ({ ...p, muted: !p.muted }))}
          onNew={startFresh}
          onContinue={continueRun}
        />
      )}

      {screen === "intro" && (
        <div className="intro-screen">
          <div className="intro-sprite">
            <PixelSprite sprite="lattice" scale={5} />
          </div>
          <Dialogue lines={INTRO} onDone={finishIntro} />
          <button className="pixel-btn ghost intro-skip" onClick={finishIntro} title="Skip the prologue (X)">
            SKIP INTRO →
          </button>
        </div>
      )}

      {screen === "field" && (
        <Overworld
          room={room}
          floor={Math.min(progress.room + 1, ROOMS.length)}
          floors={ROOMS.length}
          progress={progress}
          openingLines={opening}
          paused={codexOpen || mapOpen}
          onOpeningDone={advanceQueue}
          onEngage={() => {
            markSeen(enemy.id);
            setScreen("battle");
          }}
          onNextRoom={nextRoom}
          onSave={onSave}
          onOpenCodex={() => setCodexOpen(true)}
          onOpenMap={() => setMapOpen((v) => !v)}
          onMute={() => patch((p) => ({ ...p, muted: !p.muted }))}
        />
      )}

      {screen === "battle" && (
        <Battle
          key={enemy.id}
          enemyId={enemy.id}
          playerHp={progress.hp}
          maxHp={progress.maxHp}
          items={progress.items}
          onFinish={onBattleFinish}
        />
      )}

      {screen === "gameover" && (
        <div className="endgame">
          <div className="endgame-soul">
            <Heart size={34} />
          </div>
          <h1>STAY DETERMINED</h1>
          <p>Your coherence scattered — but the slate kept everything you learned.</p>
          <p className="dim">
            {stats.spared} spared · {stats.mended} mended · {stats.formulas} formulas recovered
          </p>
          <div className="endgame-actions">
            <button className="pixel-btn" onClick={retry}>
              CONTINUE FROM {room.card[1].toUpperCase()}
            </button>
            <button className="pixel-btn ghost" onClick={() => setScreen("title")}>
              BACK TO TITLE
            </button>
          </div>
        </div>
      )}

      {screen === "ending" && (
        <div className={`ending ending-${endingKey}`}>
          <div className="ending-stars" />
          <div className="ending-sprite">
            <PixelSprite sprite={endingKey === "equilibrium" ? "arisCore" : "aris"} scale={5} />
          </div>
          <h1>{ENDINGS[endingKey].title}</h1>
          <div className="ending-lines">
            {ENDINGS[endingKey].lines.map((l, i) => (
              <p key={i} style={{ animationDelay: `${i * 700}ms` }}>
                {l}
              </p>
            ))}
          </div>
          <div className="ending-stats">
            <div>
              <span className="k">SPARED</span>
              <span className="v">
                {stats.spared}/{stats.total}
              </span>
            </div>
            <div>
              <span className="k">MENDED</span>
              <span className="v">{stats.mended}</span>
            </div>
            <div>
              <span className="k">FORMULAS</span>
              <span className="v">{stats.formulas}</span>
            </div>
            <div>
              <span className="k">CLARITY</span>
              <span className="v">{progress.clarity}</span>
            </div>
            <div>
              <span className="k">LESSONS</span>
              <span className="v">
                {stats.lessons}/{stats.lessonTotal}
              </span>
            </div>
          </div>
          {progress.spared.length > 0 && (
            <p className="ending-roster">
              <span className="k">WALKED OUT WITH YOU</span>
              <span className="v">
                {progress.spared.map((id) => ENEMIES[id]?.spare.ally ?? ENEMIES[id]?.name ?? id).join(" · ")}
              </span>
            </p>
          )}
          {progress.mended.length > 0 && (
            <p className="ending-roster broken">
              <span className="k">LEFT IN PIECES</span>
              <span className="v">{progress.mended.map((id) => ENEMIES[id]?.name ?? id).join(" · ")}</span>
            </p>
          )}
          {stats.spared < stats.total && (
            <p className="ending-tease">
              {stats.total - stats.spared} misunderstanding{stats.total - stats.spared === 1 ? "" : "s"} were broken instead of
              taught. There is another ending, and it is harder.
            </p>
          )}
          <div className="endgame-actions">
            <button className="pixel-btn" onClick={startFresh}>
              PLAY AGAIN
            </button>
            <button className="pixel-btn ghost" onClick={() => setCodexOpen(true)}>
              READ THE SLATE
            </button>
          </div>
        </div>
      )}

      {mapOpen && <StationMap progress={progress} onClose={() => setMapOpen(false)} />}

      {codexOpen && (
        <Codex
          progress={progress}
          onClose={() => setCodexOpen(false)}
          onVolume={(volume) => patch((p) => ({ ...p, volume }))}
        />
      )}
    </div>
  );
}
