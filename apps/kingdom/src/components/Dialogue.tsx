import { useEffect, useMemo, useRef, useState } from "react";
import type { Line, Speaker } from "@/game/types";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";
import { useTypewriter } from "./hooks";

const NAMES: Record<Speaker, string> = {
  narrator: "",
  you: "YOU",
  kira: "KIRA",
  bram: "BRAM",
  tala: "TALA",
  vex: "VEX",
  aris: "DR. ARIS",
  enemy: "",
  system: "SYSTEM",
};

const COLORS: Record<Speaker, string> = {
  narrator: "#c9d4e4",
  you: "#ffffff",
  kira: "#2fd6c8",
  bram: "#e0a35c",
  tala: "#e8bd92",
  vex: "#b98bff",
  aris: "#7fe4ff",
  enemy: "#ff8fa3",
  system: "#ffd166",
};

const PORTRAIT: Partial<Record<Speaker, "kira" | "bram" | "tala">> = {
  kira: "kira",
  bram: "bram",
  tala: "tala",
};

interface DialogueProps {
  lines: Line[];
  /** called after the final line is dismissed */
  onDone: () => void;
  /** optional enemy sprite shown on the left of enemy lines */
  enemySprite?: Parameters<typeof PixelSprite>[0]["sprite"];
  /** text colour of the box border */
  accent?: string;
}

/**
 * The Undertale-style text box: one line at a time, typed out with a blip,
 * advanced with Z / Enter / a tap. Asterisks for narration, name tags for
 * everyone who has a name.
 */
export function Dialogue({ lines, onDone, enemySprite, accent = "#ffffff" }: DialogueProps) {
  const [index, setIndex] = useState(0);
  const line = lines[Math.min(index, lines.length - 1)];
  const text = useMemo(() => (line?.s === "narrator" || line?.s === "system" ? `* ${line.t}` : line?.t ?? ""), [line]);
  const { shown, done, finish } = useTypewriter(text, 20);
  const lastBlip = useRef(0);

  useEffect(() => {
    if (!line) return;
    const now = performance.now();
    if (now - lastBlip.current > 55 && shown.length < text.length) {
      lastBlip.current = now;
      audio.play("text");
    }
  }, [shown, text, line]);

  const advance = () => {
    if (!done) {
      finish();
      audio.play("blip");
      return;
    }
    if (index >= lines.length - 1) {
      audio.play("confirm");
      onDone();
      return;
    }
    audio.play("select");
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "z" || e.key === "Z" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!line) return null;
  const showEnemy = line.s === "enemy" && enemySprite;
  const showPortrait = PORTRAIT[line.s];

  return (
    <div className="dlg-wrap" onClick={advance} role="button" tabIndex={0}>
      <div className="dlg" style={{ borderColor: accent }}>
        {(showEnemy || showPortrait) && (
          <div className="dlg-portrait">
            {showEnemy && enemySprite && <PixelSprite sprite={enemySprite} scale={3} />}
            {showPortrait && <PixelSprite sprite={showPortrait} scale={3} />}
          </div>
        )}
        <div className="dlg-body">
          {NAMES[line.s] && (
            <div className="dlg-name" style={{ color: COLORS[line.s] }}>
              {NAMES[line.s]}
            </div>
          )}
          <p className="dlg-text" style={{ color: COLORS[line.s] }}>
            {shown}
            {!done && <span className="caret">▌</span>}
          </p>
        </div>
        {done && <span className="dlg-next">▼</span>}
      </div>
      <div className="dlg-hint">Z / tap to continue</div>
    </div>
  );
}

/** Small inline "<3" heart used by menus. */
export function Heart({ size = 12, color = "#ff2d55" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 9 8" className="heart" aria-hidden="true">
      <path
        d="M1 1h2v1h3V1h2v1h1v2h-1v1h-1v1H6v1H5v1H4V7H3V6H2V5H1V4H0V2h1z"
        fill={color}
        shapeRendering="crispEdges"
      />
    </svg>
  );
}
