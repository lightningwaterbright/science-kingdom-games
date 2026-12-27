import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ActOption, Enemy, Line, Progress, Question } from "@/game/types";
import { ENEMIES } from "@/game/enemies";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";
import { BulletBox } from "./BulletBox";
import { Dialogue, Heart } from "./Dialogue";
import { PixelMenu } from "./Menu";

export interface BattleResult {
  outcome: "spare" | "mend" | "dead";
  playerHp: number;
  items: Progress["items"];
  learned: string[];
  correct: number;
  wrong: number;
}

type Phase = "talk" | "menu" | "act" | "pack" | "mercy" | "question" | "enemyTurn" | "dead";

interface BattleProps {
  enemyId: string;
  playerHp: number;
  maxHp: number;
  items: Progress["items"];
  /** formulas already known, so a repeat spare does not look like a reward twice */
  onFinish: (result: BattleResult) => void;
}

export function Battle({ enemyId, playerHp, maxHp, items, onFinish }: BattleProps) {
  const enemy: Enemy = ENEMIES[enemyId];
  const [phase, setPhase] = useState<Phase>("talk");
  const [hp, setHp] = useState(playerHp);
  const [enemyHp, setEnemyHp] = useState(enemy.maxHp);
  const [insight, setInsight] = useState(0);
  const [weaken, setWeaken] = useState(0);
  const [bag, setBag] = useState(items);
  const [turn, setTurn] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [scanned, setScanned] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [learned, setLearned] = useState<string[]>([]);
  const [flash, setFlash] = useState<string | null>(null);
  const [enemyHit, setEnemyHit] = useState(false);
  const [shake, setShake] = useState(false);
  const [actLock, setActLock] = useState<string[]>([]);

  const hpPct = Math.max(0, (hp / maxHp) * 100);
  const enemyPct = Math.max(0, (enemyHp / enemy.maxHp) * 100);
  const insightPct = Math.min(100, (insight / enemy.mercyNeed) * 100);
  const canSpare = insight >= enemy.mercyNeed;
  const needMore = Math.max(0, Math.ceil(enemy.mercyNeed - insight));
  /** what the verbs are actually worth, so MERCY can explain itself */
  const perAnswer = Math.round(enemy.questions.reduce((sum, q) => sum + 10 + q.difficulty * 3, 0) / enemy.questions.length);
  const bestAct = enemy.acts.reduce((best, a) => (a.mercy && !actLock.includes(a.id) ? Math.max(best, a.mercy) : best), 0);
  const lowHp = hp > 0 && hp / maxHp <= 0.25;
  const waveNo = (turn % enemy.waves.length) + 1;

  // the score leans on how badly the fight is going
  useEffect(() => {
    audio.setIntensity(1 - enemyHp / enemy.maxHp);
  }, [enemyHp, enemy.maxHp]);

  /* the music must not stay tense after the fight */
  useEffect(() => () => audio.setIntensity(0), []);

  /* the moment it starts to understand you */
  const wasSpareable = useRef(false);
  useEffect(() => {
    if (canSpare && !wasSpareable.current) audio.play("level");
    wasSpareable.current = canSpare;
  }, [canSpare]);

  /* a heartbeat at the start of each wave while you are nearly out */
  useEffect(() => {
    if (phase === "enemyTurn" && lowHp) audio.play("lowhp");
  }, [phase, lowHp]);

  /* ── a single dialogue channel drives every narrative beat ─────────────── */
  const [talk, setTalk] = useState<{ lines: Line[]; next: () => void } | null>(() => ({
    lines: enemy.intro,
    next: () => setPhase("menu"),
  }));
  const say = useCallback((lines: Line[], next: () => void = () => setPhase("menu")) => {
    setTalk({ lines, next });
    setPhase("talk");
  }, []);

  const finish = useCallback(
    (outcome: BattleResult["outcome"]) => {
      onFinish({
        outcome,
        playerHp: Math.max(outcome === "dead" ? 0 : 1, hp),
        items: bag,
        learned,
        correct,
        wrong,
      });
    },
    [bag, correct, hp, learned, onFinish, wrong],
  );

  const wave = enemy.waves[turn % enemy.waves.length];
  const menuItems = useMemo(
    () => [
      { label: "MEND", hint: "answer · repair by force" },
      { label: "ACT", hint: "diagnose · teach" },
      { label: "PACK", hint: `coffee ×${bag.coffee} · bandage ×${bag.bandage}` },
      { label: "MERCY", hint: canSpare ? "SPARE ready" : `${Math.round(insightPct)}% understood` },
    ],
    [bag, canSpare, insightPct],
  );

  /* ── attacks ───────────────────────────────────────────────────────────── */
  const damageEnemy = (amount: number, label: string) => {
    const next = Math.max(0, enemyHp - amount);
    setEnemyHp(next);
    setEnemyHit(true);
    window.setTimeout(() => setEnemyHit(false), 140);
    setFlash(label);
    window.setTimeout(() => setFlash(null), 1100);
    audio.play("hit");
    return next;
  };

  const nextQuestion = () => {
    const q = enemy.questions[qIndex % enemy.questions.length];
    setQuestion(q);
    setQIndex((i) => i + 1);
    setPhase("question");
  };

  const onQuestionPick = (choice: number) => {
    if (!question) return;
    const q = question;
    const right = choice === q.correct;
    setQuestion(null);
    if (right) {
      const dmg = 4 + q.difficulty * 2 + (scanned ? 2 : 0);
      const nextInsight = Math.min(100, insight + 10 + q.difficulty * 3);
      const lethal = enemyHp - dmg <= 0;
      const sparedByThisAnswer = lethal && insight < enemy.mercyNeed && nextInsight >= enemy.mercyNeed;
      const nextHp = damageEnemy(sparedByThisAnswer ? dmg - 1 : dmg, `−${dmg}`);
      setInsight(nextInsight);
      if (sparedByThisAnswer) {
        setEnemyHp(1);
        setScanned(false);
        setCorrect((c) => c + 1);
        setLearned((l) => (l.includes(q.id) ? l : [...l, q.id]));
        say(
          [
            { s: "system", t: `CORRECT. ${q.explain}` },
            { s: "narrator", t: `${enemy.name} staggers — but it does not break. It is starting to understand you.` },
            { s: "system", t: "It is holding on by one point of clarity. You can still MERCY it." },
          ],
          () => setPhase("enemyTurn"),
        );
        return;
      }
      setCorrect((c) => c + 1);
      setLearned((l) => (l.includes(q.id) ? l : [...l, q.id]));
      setScanned(false);
      const hpAfter = nextHp;
      const phaseAt = enemy.phase ? enemy.phase.at * enemy.maxHp : -1;
      const willPhase = enemy.phase && enemyHp > phaseAt && hpAfter <= phaseAt;
      if (hpAfter <= 0) {
        say(
          [
            { s: "system", t: `CORRECT. ${q.explain}` },
            { s: "narrator", t: `${enemy.name} can no longer hold its shape.` },
          ],
          () => mending(),
        );
        return;
      }
      if (willPhase && enemy.id === "aris") audio.startMusic("boss2");
      say(
        [
          { s: "system", t: `CORRECT. ${q.explain}` },
          ...(willPhase ? enemy.phase!.line : [{ s: "narrator", t: `${enemy.name} takes ${dmg} clarity damage.` } as Line]),
        ],
        () => setPhase("enemyTurn"),
      );
      return;
    }
    setWrong((w) => w + 1);
    const q2 = q;
    say(
      [
        { s: "system", t: `NOT QUITE. The answer is ${q2.options[q2.correct]}.` },
        { s: "system", t: q2.explain },
        { s: "narrator", t: `${enemy.name} grows sharper. You feel the next wave coming.` },
      ],
      () => setPhase("enemyTurn"),
    );
    setWeaken((w) => Math.max(-40, w - 10));
  };

  const mending = () => {
    say(enemy.mend.line, () => finish("mend"));
  };

  const doCheck = () => {
    say([{ s: "system", t: enemy.check }, { s: "narrator", t: enemy.flavor[turn % enemy.flavor.length] }], () => setPhase("menu"));
  };

  const doAct = (act: ActOption) => {
    setActLock((l) => [...l, act.id]);
    if (act.effect === "heal") setHp((h) => Math.min(maxHp, h + 6));
    if (act.effect === "weaken") setWeaken((w) => Math.min(60, w + (act.weaken ?? 20)));
    if (act.effect === "scan") setScanned(true);
    if (act.mercy) setInsight((v) => Math.min(100, v + act.mercy!));
    audio.play(act.effect === "weaken" ? "hit" : "heal");
    say(act.line, () => setPhase("enemyTurn"));
  };

  const doItem = (kind: "coffee" | "bandage") => {
    if (bag[kind] <= 0) return;
    const heal = kind === "coffee" ? 10 : 6;
    setBag((b) => ({ ...b, [kind]: b[kind] - 1 }));
    setHp((h) => Math.min(maxHp, h + heal));
    audio.play("heal");
    say(
      [
        {
          s: "narrator",
          t:
            kind === "coffee"
              ? "You drink the scavenged coffee. It tastes of rust and hope. You recover 10 coherence."
              : "You wrap a sterilised bandage around your scraped soul. You recover 6 coherence.",
        },
      ],
      () => setPhase("enemyTurn"),
    );
  };

  const doSpare = () => {
    audio.play("mercy");
    say(enemy.spare.line, () => finish("spare"));
  };

  const onEnemyTurnEnd = () => {
    setTurn((t) => t + 1);
    setPhase("menu");
  };

  const onPlayerDamage = (amount: number) => {
    setShake(true);
    window.setTimeout(() => setShake(false), 180);
    setHp((h) => {
      const next = Math.max(0, h - amount);
      if (next <= 0) {
        window.setTimeout(() => {
          setTalk({
            lines: [
              { s: "narrator", t: "Your coherence scatters. The station goes quiet." },
              { s: "system", t: "* Stay determined." },
            ],
            next: () => {},
          });
          setPhase("dead");
        }, 260);
      }
      return next;
    });
  };

  /* ── render helpers ────────────────────────────────────────────────────── */
  const enemySpriteScale = enemyId === "aris" ? 7 : 8;

  return (
    <div className={`battle ${shake ? "shake" : ""} ${lowHp ? "low" : ""}`}>
      <div className="battle-stage">
        <div className="enemy-slot">
          <div className={`enemy-sprite ${enemyHit ? "hit" : ""}`}>
            <PixelSprite sprite={enemy.id === "aris" ? "aris" : enemy.sprite} scale={enemySpriteScale} />
          </div>
          {flash && <div className="dmg-float">{flash}</div>}
        </div>

        <div className="enemy-hud">
          <div className="hud-nameplate">
            <span className="hud-name">{enemy.name}</span>
            <span className="hud-role">{enemy.role}</span>
            <span className="hud-badges">
              <span className="hud-badge">
                WAVE {waveNo}/{enemy.waves.length}
              </span>
              {weaken !== 0 && (
                <span className={`hud-badge ${weaken < 0 ? "bad" : "good"}`}>
                  ATTACKS {weaken > 0 ? "−" : "+"}
                  {Math.abs(Math.round(weaken))}%
                </span>
              )}
            </span>
          </div>
          <div className="bar bar-hp">
            <div className="bar-fill" style={{ width: `${enemyPct}%` }} />
            <span className="bar-label">
              {Math.max(0, Math.ceil(enemyHp))} / {enemy.maxHp}
            </span>
          </div>
          <div className="bar bar-insight" title="Understanding — fill this to open MERCY">
            <div className="bar-fill" style={{ width: `${insightPct}%` }} />
            <span className="bar-label">
              {canSpare ? "UNDERSTOOD · MERCY OPEN" : `UNDERSTANDING ${Math.round(insightPct)}%`}
            </span>
          </div>
        </div>
      </div>

      <div className="battle-console">
        {phase === "talk" && talk && (
          <Dialogue
            lines={talk.lines}
            enemySprite={enemy.sprite}
            accent={enemyId === "aris" ? "#7fe4ff" : "#ffffff"}
            onDone={() => {
              const next = talk.next;
              setTalk(null);
              next();
            }}
          />
        )}

        {phase === "question" && question && (
          <div className="question-panel">
            <div className="q-tag">
              MEND · {question.topic.toUpperCase()} · <span className={`diff d${question.difficulty}`}>{"★".repeat(question.difficulty)}</span>
              {scanned && <span className="q-scan">SCANNED +2</span>}
            </div>
            <p className="q-prompt">{question.prompt}</p>
            {question.givens && <pre className="q-givens">{question.givens}</pre>}
            <PixelMenu items={question.options.map((o) => ({ label: o }))} onSelect={onQuestionPick} />
            <div className="q-foot">Z / tap to answer · a wrong answer costs you the turn</div>
          </div>
        )}

        {phase === "act" && (
          <div className="question-panel">
            <div className="q-tag">ACT · choose how to teach it</div>
            <PixelMenu
              items={[
                { label: "CHECK", hint: "read its stats" },
                ...enemy.acts.map((a) => ({ label: a.label, hint: actLock.includes(a.id) ? "used" : a.effect, disabled: actLock.includes(a.id) })),
                { label: "← BACK" },
              ]}
              onSelect={(i) => {
                if (i === 0) return doCheck();
                if (i === enemy.acts.length + 1) return setPhase("menu");
                doAct(enemy.acts[i - 1]);
              }}
            />
          </div>
        )}

        {phase === "pack" && (
          <div className="question-panel">
            <div className="q-tag">PACK</div>
            <PixelMenu
              items={[
                { label: `COFFEE ×${bag.coffee}`, hint: "+10 coherence", disabled: bag.coffee <= 0 },
                { label: `BANDAGE ×${bag.bandage}`, hint: "+6 coherence", disabled: bag.bandage <= 0 },
                { label: "← BACK" },
              ]}
              onSelect={(i) => {
                if (i === 0) return doItem("coffee");
                if (i === 1) return doItem("bandage");
                setPhase("menu");
              }}
            />
          </div>
        )}

        {phase === "mercy" && (
          <div className="question-panel">
            <div className="q-tag">
              MERCY · {canSpare ? "IT IS READY" : `${needMore} UNDERSTANDING TO GO`}
            </div>
            <div className={`bar bar-insight ${canSpare ? "ready" : ""}`}>
              <div className="bar-fill" style={{ width: `${insightPct}%` }} />
              <span className="bar-label">
                {Math.round(insight)} / {enemy.mercyNeed}
              </span>
            </div>
            <PixelMenu
              items={[
                { label: "SPARE", hint: canSpare ? "let it keep its formula" : "not yet", disabled: !canSpare },
                { label: "← BACK" },
              ]}
              onSelect={(i) => {
                if (i === 0) return doSpare();
                setPhase("menu");
              }}
            />
            {!canSpare && (
              <p className="q-foot">
                {bestAct > 0
                  ? `It still does not understand you. A correct MEND answer is worth about ${perAnswer}; an ACT is worth up to ${bestAct}.`
                  : `Every ACT is spent. Only MEND answers will reach it now — about ${perAnswer} each.`}
              </p>
            )}
          </div>
        )}

        {phase === "enemyTurn" && (
          <BulletBox wave={wave} weaken={weaken} onDamage={onPlayerDamage} onEnd={onEnemyTurnEnd} />
        )}

        {phase === "dead" && talk && (
          <Dialogue
            lines={talk.lines}
            enemySprite={enemy.sprite}
            onDone={() => finish("dead")}
          />
        )}

        {(phase === "menu" || phase === "enemyTurn") && (
          <div className="battle-bottom">
            <div className="player-hud">
              <span className="player-tag">YOU</span>
              <div className={`bar bar-player ${lowHp ? "low" : ""}`}>
                <div className="bar-fill" style={{ width: `${hpPct}%` }} />
                <span className="bar-label">
                  <Heart size={9} /> {Math.max(0, Math.ceil(hp))} / {maxHp}
                </span>
              </div>
            </div>
            {phase === "menu" && (
              <PixelMenu
                items={menuItems}
                columns={2}
                onSelect={(i) => {
                  if (i === 0) {
                    setPhase("question");
                    nextQuestion();
                  } else if (i === 1) setPhase("act");
                  else if (i === 2) setPhase("pack");
                  else setPhase("mercy");
                }}
              />
            )}
            {phase === "enemyTurn" && <div className="turn-note">Its turn. Keep the heart whole.</div>}
          </div>
        )}
      </div>
    </div>
  );
}
