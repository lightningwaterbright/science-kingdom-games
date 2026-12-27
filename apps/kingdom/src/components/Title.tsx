import { useEffect, useState } from "react";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";
import { PixelMenu } from "./Menu";

/* ═══════════════════════════════════════════════════════════════════════════
   TITLE — the run summary lives here, and erasing a run has to be deliberate.
   Starting over used to be a single keypress; now it costs a sentence about
   exactly what you are about to lose.
   ═══════════════════════════════════════════════════════════════════════════ */

export interface SaveSummary {
  floor: number;
  total: number;
  spared: number;
  mended: number;
  formulas: number;
  lost: number;
  finished: boolean;
}

interface TitleProps {
  save: SaveSummary | null;
  muted: boolean;
  onMute: () => void;
  onNew: () => void;
  onContinue: () => void;
}

const HOW = [
  "TWO VERBS, ONE CHOICE.",
  "MEND — answer a question correctly and the misunderstanding takes clarity damage. Break it, fix the symptom, move on.",
  "ACT — diagnose: scan the monster, quote a formula, measure its flaw. Every ACT that lands weakens its next attack and raises UNDERSTANDING.",
  "MERCY — once UNDERSTANDING is full, you can SPARE it. A spared monster hands over the formula it was guarding, and joins the station crew.",
  "The mended give you nothing but silence. The spared give you the science.",
  "",
  "KEYS — arrows / WASD walk · Z or Enter confirm · X back · C codex · TAB station map · M mute",
  "IN BATTLE — the red heart is you. Drag it, or steer it with the arrows.",
];

export function Title({ save, muted, onMute, onNew, onContinue }: TitleProps) {
  const [how, setHow] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "x" || k === "backspace" || k === "n") {
        e.preventDefault();
        audio.play("cancel");
        setConfirming(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirming]);

  const continueHint = save
    ? save.finished
      ? "the station is settled"
      : `floor ${save.floor}/${save.total} · ${save.spared} spared · ${save.formulas} formulas`
    : "";

  return (
    <div className="title-screen">
      <div className="title-stars" />
      <button className="hud-btn title-sound" onClick={onMute} title="Mute (M)" aria-label={muted ? "unmute" : "mute"}>
        {muted ? "🔇" : "🔊"} SOUND
      </button>
      <div className="title-halo" />
      <div className="title-mark">
        <PixelSprite sprite="aris" scale={4} />
      </div>
      <h1 className="title-logo">
        CHRONOS
        <span className="title-logo-sub">a tale of two phases</span>
      </h1>
      <p className="title-blurb">
        One kingdom of <em>chemistry</em>. One station of <em>materials</em>. One frozen world that is waiting to be either
        repaired or understood.
      </p>

      <div className="title-menu">
        <PixelMenu
          active={!how && !confirming}
          items={[
            ...(save ? [{ label: save.finished ? "SEE THE ENDING" : "CONTINUE", hint: continueHint }] : []),
            { label: save ? "NEW GAME" : "BEGIN", hint: save ? "erase the slate" : "wake up in the basement" },
            { label: "HOW TO PLAY", hint: "verbs, keys, mercy" },
          ]}
          onSelect={(i) => {
            audio.play("confirm");
            if (save && save.finished) {
              if (i === 0) onContinue();
              else if (i === 1) setConfirming(true);
              else setHow(true);
              return;
            }
            if (i === 0 && save) onContinue();
            else if (i === (save ? 1 : 0)) {
              if (save) setConfirming(true);
              else onNew();
            } else setHow(true);
          }}
        />
      </div>

      <div className="title-footer">
        <span>CHEMISTRY · Project Valence</span>
        <span className="dot">·</span>
        <span>MATERIALS · Protocol Chronos</span>
      </div>

      {how && (
        <div className="howto-backdrop" onClick={() => setHow(false)} role="presentation">
          <div className="howto" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="how to play">
            <h2>HOW TO PLAY</h2>
            {HOW.map((line, i) =>
              line === "" ? (
                <br key={i} />
              ) : line.startsWith("KEYS") || line.startsWith("IN BATTLE") ? (
                <p key={i} className="howto-keys">
                  {line}
                </p>
              ) : (
                <p key={i}>{line}</p>
              ),
            )}
            <button className="pixel-btn" onClick={() => setHow(false)}>
              GOT IT
            </button>
          </div>
        </div>
      )}

      {confirming && save && (
        <div className="howto-backdrop" onClick={() => setConfirming(false)} role="presentation">
          <div className="howto confirm" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="erase the slate">
            <h2>ERASE THE SLATE?</h2>
            <p>
              This throws away a real run: floor {save.floor}/{save.total}, {save.spared} spared, {save.mended} mended,{" "}
              {save.formulas} formulas, and {save.lost} lesson{save.lost === 1 ? "" : "s"} learned.
            </p>
            {save.spared > 0 && (
              <p className="confirm-warn">
                The monsters you taught will not remember being taught. That is the only thing in the station that cannot be
                recovered.
              </p>
            )}
            <div className="confirm-actions">
              <button
                className="pixel-btn"
                onClick={() => {
                  audio.play("cancel");
                  setConfirming(false);
                }}
              >
                KEEP MY RUN
              </button>
              <button
                className="pixel-btn danger"
                onClick={() => {
                  audio.play("confirm");
                  setConfirming(false);
                  onNew();
                }}
              >
                ERASE AND BEGIN
              </button>
            </div>
            <p className="confirm-hint">Esc / X to go back</p>
          </div>
        </div>
      )}
    </div>
  );
}
