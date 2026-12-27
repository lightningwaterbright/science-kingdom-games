import { useEffect, useRef, useState } from "react";
import type { Line, Progress, Room } from "@/game/types";
import { ENEMIES } from "@/game/enemies";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";
import { Dialogue, Heart } from "./Dialogue";

/* ═══════════════════════════════════════════════════════════════════════════
   OVERWORLD — one corridor per room, walked by the SOUL itself.
   A save point on the left, the monster (or its settled remains) in the middle,
   and a door on the right that only opens once the room has been resolved.
   ═══════════════════════════════════════════════════════════════════════════ */

const SPEED = 34; // percent per second
const ENEMY_X = 60;
const STAR_X = 16;
const DOOR_X = 92;

interface OverworldProps {
  room: Room;
  progress: Progress;
  openingLines: Line[] | null;
  onOpeningDone: () => void;
  onEngage: () => void;
  onNextRoom: () => void;
  onSave: () => void;
  onOpenCodex: () => void;
  onMute: () => void;
}

export function Overworld({ room, progress, openingLines, onOpeningDone, onEngage, onNextRoom, onSave, onOpenCodex, onMute }: OverworldProps) {
  const enemy = ENEMIES[room.enemyId];
  const sparedHere = progress.spared.includes(enemy.id);
  const mendedHere = progress.mended.includes(enemy.id);
  const cleared = sparedHere || mendedHere;
  const [x, setX] = useState(6);
  const [talk, setTalk] = useState<Line[] | null>(openingLines);
  const [prompt, setPrompt] = useState<string | null>(null);
  const keys = useRef(new Set<string>());
  const pos = useRef(6);
  const busy = useRef(0);

  useEffect(() => {
    pos.current = 6;
    setX(6);
  }, [room.id]);

  useEffect(() => {
    if (openingLines) setTalk(openingLines);
  }, [openingLines]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowleft", "arrowright", "a", "d"].includes(k)) {
        keys.current.add(k);
        e.preventDefault();
      }
      if (k === "c") {
        audio.play("blip");
        onOpenCodex();
      }
      if (k === "m") onMute();
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [onMute, onOpenCodex]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (talk) return;
      let dir = 0;
      if (keys.current.has("arrowleft") || keys.current.has("a")) dir -= 1;
      if (keys.current.has("arrowright") || keys.current.has("d")) dir += 1;
      if (dir !== 0) {
        pos.current = Math.max(4, Math.min(96, pos.current + dir * SPEED * dt));
        setX(pos.current);
        busy.current = 0;
      }
      const nearEnemy = Math.abs(pos.current - ENEMY_X) < 6;
      const nearStar = Math.abs(pos.current - STAR_X) < 6;
      const nearDoor = Math.abs(pos.current - DOOR_X) < 6;
      setPrompt(
        !cleared && nearEnemy
          ? "Z · ENGAGE"
          : cleared && nearEnemy
            ? `Z · TALK TO ${enemy.spare.ally ?? enemy.name}`
            : nearStar
              ? "Z · SAVE"
              : nearDoor && cleared
                ? "Z · GO ON"
                : null,
      );
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cleared, enemy, talk]);

  const interact = () => {
    if (talk) return;
    const nearEnemy = Math.abs(x - ENEMY_X) < 6;
    const nearStar = Math.abs(x - STAR_X) < 6;
    const nearDoor = Math.abs(x - DOOR_X) < 6;
    if (nearStar) {
      audio.play("save");
      onSave();
      setTalk([
        { s: "system", t: `* ${room.save}` },
        { s: "narrator", t: "Your coherence is restored. The slate remembers this room." },
      ]);
      return;
    }
    if (!cleared && nearEnemy) {
      audio.play("boss");
      onEngage();
      return;
    }
    if (cleared && nearEnemy) {
      audio.play("blip");
      setTalk([
        {
          s: "narrator",
          t: mendedHere
            ? "Nothing is left here but the shape it used to hold. The room is quieter than it should be."
            : enemy.id === "aris"
              ? "Dr. Aris watches the readouts and mutters about grading curves."
              : `${enemy.spare.ally ?? enemy.name} is settled here now, and seems content.`,
        },
      ]);
      return;
    }
    if (cleared && nearDoor) {
      audio.play("confirm");
      onNextRoom();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "z" || k === "enter" || k === " ") {
        e.preventDefault();
        interact();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="world" style={{ ["--room-hue" as string]: room.hue }}>
      <header className="world-hud">
        <div className="hud-left">
          <span className="hud-area">{room.area}</span>
          <span className="hud-sub">{room.card[1]}</span>
        </div>
        <div className="hud-stats">
          <span className="stat">
            <Heart size={10} /> {progress.hp}/{progress.maxHp}
          </span>
          <span className="stat">✧ {progress.clarity} clarity</span>
          <span className="stat">Σ {progress.formulas.length} formulas</span>
          <button className="hud-btn" onClick={onOpenCodex} title="Codex (C)">
            CODEX
          </button>
          <button className="hud-btn" onClick={onMute} title="Mute (M)">
            {progress.muted ? "🔇" : "🔊"}
          </button>
        </div>
      </header>

      <div className="room">
        <div className="room-sky" />
        <div className="room-stars" />
        <div className="room-floor" />
        <div className="room-glow" />

        <div className="star" style={{ left: `${STAR_X}%` }} onClick={interact} role="presentation">
          <div className="star-icon">✧</div>
          <div className="star-label">SAVE</div>
        </div>

        <div className="room-enemy" style={{ left: `${ENEMY_X}%` }}>
          <div className={`room-enemy-sprite ${sparedHere ? "settled" : mendedHere ? "broken" : "idle"}`}>
            <PixelSprite sprite={enemy.id === "aris" ? "aris" : enemy.sprite} scale={5} />
          </div>
          <div className="room-enemy-name">
            {sparedHere ? enemy.spare.ally ?? enemy.name : mendedHere ? "MENDED · SILENT" : enemy.name}
          </div>
        </div>

        <div className={`room-door ${cleared ? "open" : ""}`} style={{ left: `${DOOR_X}%` }} onClick={interact} role="presentation">
          <div className="door-frame">
            <div className="door-slit" />
          </div>
          <div className="door-label">{cleared ? "ONWARD" : "SEALED"}</div>
        </div>

        <div className="soul-walker" style={{ left: `${x}%` }}>
          <Heart size={18} />
        </div>

        {prompt && <div className="world-prompt">{prompt}</div>}
        <div className="world-touch">
          <button
            className="touch-btn"
            onPointerDown={() => keys.current.add("arrowleft")}
            onPointerUp={() => keys.current.delete("arrowleft")}
            onPointerLeave={() => keys.current.delete("arrowleft")}
            aria-label="walk left"
          >
            ◀
          </button>
          <button className="touch-btn engage" onClick={interact} aria-label="interact">
            Z
          </button>
          <button
            className="touch-btn"
            onPointerDown={() => keys.current.add("arrowright")}
            onPointerUp={() => keys.current.delete("arrowright")}
            onPointerLeave={() => keys.current.delete("arrowright")}
            aria-label="walk right"
          >
            ▶
          </button>
        </div>
      </div>

      {talk && (
        <Dialogue
          lines={talk}
          enemySprite={cleared ? undefined : enemy.sprite}
          accent={room.hue}
          onDone={() => {
            setTalk(null);
            onOpeningDone();
          }}
        />
      )}
    </div>
  );
}
