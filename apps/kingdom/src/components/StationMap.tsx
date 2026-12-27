import { useEffect } from "react";
import type { Progress } from "@/game/types";
import { ENEMIES } from "@/game/enemies";
import { ROOMS } from "@/game/story";
import { Heart } from "./Dialogue";

/* ═══════════════════════════════════════════════════════════════════════════
   STATION MAP — the whole run at a glance.
   A vertical cable schematic: the university basement at the bottom, seven
   sectors stacked above it, and the core at the top where the White
   Equilibrium came from. Settled floors are lit, the rest are dark.
   ═══════════════════════════════════════════════════════════════════════════ */

export function StationMap({ progress, onClose }: { progress: Progress; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "x" || k === "backspace") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const settled = ROOMS.filter((room) => {
    const id = ENEMIES[room.enemyId]?.id;
    return progress.spared.includes(id) || progress.mended.includes(id);
  }).length;

  // top of the station first
  const ordered = ROOMS.map((room, index) => ({ room, index })).reverse();
  const here = ROOMS[progress.room];

  return (
    <div
      className="station-map"
      role="dialog"
      aria-modal="true"
      aria-label="station map"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="station-panel">
        <header className="station-head">
          <div>
            <span className="station-title">STATION CHRONOS</span>
            <span className="station-sub">CABLE SCHEMATIC · {settled}/{ROOMS.length} FLOORS SETTLED</span>
          </div>
          <button className="hud-btn" onClick={onClose} title="Close map (Tab)">
            CLOSE
          </button>
        </header>

        <div className="station-body">
          <div className="st-eq">
            <span>▲ WHITE EQUILIBRIUM ▲</span>
            <em>nothing above this line is allowed to change</em>
          </div>

          <ol className="st-nodes">
            {ordered.map(({ room, index }) => {
              const enemy = ENEMIES[room.enemyId];
              const isSpared = progress.spared.includes(enemy.id);
              const isMended = progress.mended.includes(enemy.id);
              const state = index === progress.room ? "here" : index < progress.room ? "past" : "ahead";
              return (
                <li key={room.id} className={`st-node ${state} ${isSpared ? "spared" : isMended ? "mended" : ""}`}>
                  <span className="st-dot">{state === "here" ? <Heart size={11} /> : null}</span>
                  <div className="st-body">
                    <span className="st-area">{room.card[0]}</span>
                    <span className="st-place">{room.card[1]}</span>
                    <span className="st-monster">
                      {state === "ahead" ? "· · ·" : enemy.name}
                      {isSpared && enemy.spare.ally ? ` → ${enemy.spare.ally}` : ""}
                    </span>
                  </div>
                  <span className={`st-chip ${state}`}>
                    {isSpared ? "SPARED" : isMended ? "MENDED" : state === "here" ? "HERE" : state === "past" ? "PASSED" : "SEALED"}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="st-ground">
            <span>GROUND LEVEL · COLLAPSED UNIVERSITY</span>
            <em>you are in {here.card[1].toLowerCase()}</em>
          </div>
        </div>

        <footer className="station-foot">
          <span className="st-legend">
            <i className="dot here" /> here
            <i className="dot spared" /> spared
            <i className="dot mended" /> mended
            <i className="dot ahead" /> sealed
          </span>
          <span className="st-tally">
            {progress.spared.length} spared · {progress.mended.length} mended · {progress.formulas.length} formulas · {progress.clarity} clarity
          </span>
        </footer>
      </div>
    </div>
  );
}
