import { useState } from "react";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";
import { PixelMenu } from "./Menu";

interface TitleProps {
  hasSave: boolean;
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
  "KEYS — arrows / WASD walk · Z or Enter confirm · X back · C codex · M mute",
  "IN BATTLE — the red heart is you. Drag it, or steer it with the arrows.",
];

export function Title({ hasSave, onNew, onContinue }: TitleProps) {
  const [how, setHow] = useState(false);

  return (
    <div className="title-screen">
      <div className="title-stars" />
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
          active={!how}
          items={[
            ...(hasSave ? [{ label: "CONTINUE", hint: "the slate remembers" }] : []),
            { label: hasSave ? "NEW GAME" : "BEGIN", hint: hasSave ? "erase the slate" : "wake up in the basement" },
            { label: "HOW TO PLAY", hint: "verbs, keys, mercy" },
          ]}
          onSelect={(i) => {
            audio.play("confirm");
            const base = hasSave ? 1 : 0;
            if (i === 0 && hasSave) onContinue();
            else if (i === base) onNew();
            else setHow(true);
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
          <div className="howto" onClick={(e) => e.stopPropagation()} role="dialog">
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
    </div>
  );
}
