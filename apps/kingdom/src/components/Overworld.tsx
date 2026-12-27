import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Line, Progress, Room } from "@/game/types";
import { ENEMIES } from "@/game/enemies";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";
import { TILE, boxFree, mapFor, tileCentre } from "@/game/maps";
import { Dialogue, Heart } from "./Dialogue";

/* ═══════════════════════════════════════════════════════════════════════════
   OVERWORLD — the rooms are real places now.
   Each area is a painted tile grid (maps.ts) walked in two dimensions with a
   following camera: save point, monster, terminal and exit sit where the map
   puts them, and walls actually stop you.
   ═══════════════════════════════════════════════════════════════════════════ */

const SPEED = 82; // world pixels per second
const HALF = 5.5; // collision half-size of the SOUL
const REACH = 26; // Chebyshev radius, in world pixels, for using something
const HEART = 16;

const TILE_CLASS: Record<string, string> = {
  "#": "t-wall",
  "=": "t-ledge",
  ",": "t-grate",
  ":": "t-tile",
  "~": "t-water",
  b: "t-prop p-bench",
  c: "t-prop p-crate",
  "|": "t-prop p-pillar",
  o: "t-prop p-machine",
  "*": "t-prop p-lamp",
  x: "t-prop p-crystal",
  "^": "t-prop p-rubble",
};

type Near = "save" | "enemy" | "door" | "terminal" | null;

interface OverworldProps {
  room: Room;
  /** 1-based index of this floor, for the HUD */
  floor: number;
  floors: number;
  progress: Progress;
  openingLines: Line[] | null;
  paused: boolean;
  onOpeningDone: () => void;
  onEngage: () => void;
  onNextRoom: () => void;
  onSave: () => void;
  onOpenCodex: () => void;
  onOpenMap: () => void;
  onMute: () => void;
}

export function Overworld({
  room,
  floor,
  floors,
  progress,
  openingLines,
  paused,
  onOpeningDone,
  onEngage,
  onNextRoom,
  onSave,
  onOpenCodex,
  onOpenMap,
  onMute,
}: OverworldProps) {
  const map = useMemo(() => mapFor(room.id), [room.id]);
  const enemy = ENEMIES[room.enemyId];
  const sparedHere = progress.spared.includes(enemy.id);
  const mendedHere = progress.mended.includes(enemy.id);
  const cleared = sparedHere || mendedHere;

  const spawn = useMemo(() => tileCentre(map.spawn), [map]);
  const saveAt = useMemo(() => tileCentre(map.save), [map]);
  const enemyAt = useMemo(() => tileCentre(map.enemy), [map]);
  const doorAt = useMemo(() => (map.door ? tileCentre(map.door) : null), [map]);
  const terminalAt = useMemo(() => (map.terminal ? tileCentre(map.terminal) : null), [map]);

  const [talk, setTalk] = useState<Line[] | null>(openingLines);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [view, setView] = useState({ w: 640, h: 320 });

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const keys = useRef(new Set<string>());
  const pos = useRef({ x: spawn.x, y: spawn.y });
  const nearRef = useRef<Near>(null);
  const talkRef = useRef<Line[] | null>(openingLines);
  const pausedRef = useRef(paused);
  const fromOpening = useRef(false);
  const interactRef = useRef<() => void>(() => undefined);
  const viewRef = useRef(view);

  talkRef.current = talk;
  pausedRef.current = paused;
  viewRef.current = view;

  /* reset to the entrance whenever the room changes */
  useEffect(() => {
    pos.current = { x: spawn.x, y: spawn.y };
    nearRef.current = null;
    setPrompt(null);
    setTalk(openingLines);
    fromOpening.current = Boolean(openingLines);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id, spawn.x, spawn.y]);

  useEffect(() => {
    if (openingLines) {
      setTalk(openingLines);
      fromOpening.current = true;
    }
  }, [openingLines]);

  /* measure the viewport so the camera can scale to it */
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setView({ w: el.clientWidth || 640, h: el.clientHeight || 320 });
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* camera + scale, applied to the world layer */
  const placeWorld = useCallback(() => {
    const world = worldRef.current;
    if (!world) return;
    const { w, h } = viewRef.current;
    const worldW = map.w * TILE;
    const worldH = map.h * TILE;
    const scale = Math.max(1, Math.min(2.4, Math.max(w / worldW, h / worldH)));
    const visibleW = w / scale;
    const visibleH = h / scale;
    const camX = Math.max(0, Math.min(worldW - visibleW, pos.current.x - visibleW / 2));
    const camY = Math.max(0, Math.min(worldH - visibleH, pos.current.y - visibleH / 2));
    const padY = worldH < visibleH ? (visibleH - worldH) / 2 : 0;
    world.style.transform = `translate3d(${-camX * scale}px, ${(-camY + padY) * scale}px, 0) scale(${scale})`;
  }, [map.w, map.h]);

  useEffect(() => {
    placeWorld();
  }, [placeWorld, view, room.id]);

  /* movement */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!talkRef.current && !pausedRef.current) {
        let dx = 0;
        let dy = 0;
        const held = keys.current;
        if (held.has("arrowleft") || held.has("a")) dx -= 1;
        if (held.has("arrowright") || held.has("d")) dx += 1;
        if (held.has("arrowup") || held.has("w")) dy -= 1;
        if (held.has("arrowdown") || held.has("s")) dy += 1;
        if (dx || dy) {
          const len = Math.hypot(dx, dy);
          const nx = pos.current.x + (dx / len) * SPEED * dt;
          const ny = pos.current.y + (dy / len) * SPEED * dt;
          if (boxFree(map, nx, pos.current.y, HALF)) pos.current.x = nx;
          if (boxFree(map, pos.current.x, ny, HALF)) pos.current.y = ny;
        }
      }

      const player = playerRef.current;
      if (player) {
        player.style.transform = `translate3d(${pos.current.x - HEART / 2}px, ${pos.current.y - HEART / 2}px, 0)`;
      }
      placeWorld();

      /* what am I standing next to? */
      const at = (p: { x: number; y: number } | null) =>
        Boolean(p && Math.abs(pos.current.x - p.x) < REACH && Math.abs(pos.current.y - p.y) < REACH);
      const near: Near = at(saveAt)
        ? "save"
        : at(enemyAt)
          ? "enemy"
          : at(terminalAt)
            ? "terminal"
            : at(doorAt)
              ? "door"
              : null;
      if (near !== nearRef.current) {
        nearRef.current = near;
        setPrompt(
          near === "save"
            ? "Z · SAVE"
            : near === "enemy"
              ? cleared
                ? `Z · TALK TO ${(enemy.spare.ally ?? enemy.name).toUpperCase()}`
                : "Z · ENGAGE"
              : near === "terminal"
                ? "Z · READ TERMINAL"
                : near === "door"
                  ? cleared
                    ? "Z · GO ON"
                    : "SEALED UNTIL THIS FLOOR IS SETTLED"
                  : null,
        );
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [map, cleared, enemy, saveAt, enemyAt, terminalAt, doorAt, placeWorld]);

  /* keys */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (pausedRef.current && k !== "tab") return;
      if (["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"].includes(k)) {
        keys.current.add(k);
        e.preventDefault();
      }
      if (k === "z" || k === "enter" || k === " ") {
        e.preventDefault();
        interactRef.current();
      }
      if (k === "c") onOpenCodex();
      if (k === "tab") {
        e.preventDefault();
        onOpenMap();
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [onOpenCodex, onOpenMap]);

  const interact = () => {
    if (talk || paused) return;
    const near = nearRef.current;
    if (near === "save") {
      audio.play("save");
      onSave();
      setTalk([
        { s: "system", t: `* ${room.save}` },
        { s: "narrator", t: "Your coherence is restored. The slate remembers this room." },
      ]);
      fromOpening.current = false;
      return;
    }
    if (near === "enemy") {
      if (!cleared) {
        audio.play("boss");
        onEngage();
        return;
      }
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
      fromOpening.current = false;
      return;
    }
    if (near === "terminal") {
      audio.play("blip");
      setTalk(map.terminalLines);
      fromOpening.current = false;
      return;
    }
    if (near === "door") {
      if (!cleared) {
        audio.play("cancel");
        setTalk([{ s: "narrator", t: "The lift is sealed. Whatever is loose on this floor has to be settled first." }]);
        fromOpening.current = false;
        return;
      }
      audio.play("confirm");
      onNextRoom();
    }
  };
  interactRef.current = interact;

  const tiles = useMemo(() => {
    const out: { x: number; y: number; cls: string; key: string }[] = [];
    map.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const cls = TILE_CLASS[row[x]];
        if (cls) out.push({ x, y, cls, key: `${x}:${y}` });
      }
    });
    return out;
  }, [map]);

  const worldW = map.w * TILE;
  const worldH = map.h * TILE;

  return (
    <div className="world" style={{ ["--room-hue" as string]: room.hue } as CSSProperties}>
      <header className="world-hud">
        <div className="hud-left">
          <span className="hud-area">
            <span className="hud-floor">
              FLOOR {floor}/{floors}
            </span>
            {room.area}
          </span>
          <span className="hud-sub">{room.card[1]}</span>
        </div>
        <div className="hud-stats">
          <span className="stat">
            <Heart size={10} /> {progress.hp}/{progress.maxHp}
          </span>
          <span className="stat">✧ {progress.clarity} clarity</span>
          <span className="stat">Σ {progress.formulas.length} formulas</span>
          <button className="hud-btn" onClick={onOpenMap} title="Station map (Tab)">
            MAP
          </button>
          <button className="hud-btn" onClick={onOpenCodex} title="Codex (C)">
            CODEX
          </button>
          <button className="hud-btn" onClick={onMute} title="Mute (M)">
            {progress.muted ? "🔇" : "🔊"}
          </button>
        </div>
      </header>

      <div className="map-viewport" ref={viewportRef}>
        <div className="map-world" ref={worldRef} style={{ width: worldW, height: worldH }}>
          {tiles.map((t) => (
            <div
              key={t.key}
              className={`tile ${t.cls}`}
              style={{ left: t.x * TILE, top: t.y * TILE, width: TILE, height: TILE }}
            />
          ))}

          <div className="map-save" style={{ left: saveAt.x, top: saveAt.y }} onClick={interact} role="presentation">
            <div className="star-icon">✧</div>
            <div className="star-label">SAVE</div>
          </div>

          <div className="map-monster" style={{ left: enemyAt.x, top: enemyAt.y }}>
            <div className={`monster-body ${sparedHere ? "settled" : mendedHere ? "broken" : "idle"}`}>
              <PixelSprite sprite={enemy.id === "aris" ? "aris" : enemy.sprite} scale={4} />
            </div>
            <div className="room-enemy-name">
              {sparedHere ? enemy.spare.ally ?? enemy.name : mendedHere ? "MENDED · SILENT" : enemy.name}
            </div>
          </div>

          {terminalAt && (
            <div className="map-terminal" style={{ left: terminalAt.x, top: terminalAt.y }} onClick={interact} role="presentation">
              <div className="terminal-screen" />
              <div className="terminal-label">TERMINAL</div>
            </div>
          )}

          {doorAt && (
            <div className={`map-door ${cleared ? "open" : ""}`} style={{ left: doorAt.x, top: doorAt.y }} onClick={interact} role="presentation">
              <div className="door-frame">
                <div className="door-slit" />
              </div>
              <div className="door-label">{cleared ? "ONWARD" : "SEALED"}</div>
            </div>
          )}

          <div className="soul-walker" ref={playerRef} style={{ left: 0, top: 0 }}>
            <Heart size={HEART} />
          </div>
        </div>

        <div className="map-vignette" />
        {prompt && <div className="world-prompt">{prompt}</div>}

        <div className="map-dpad">
          <button
            className="touch-btn up"
            onPointerDown={() => keys.current.add("arrowup")}
            onPointerUp={() => keys.current.delete("arrowup")}
            onPointerLeave={() => keys.current.delete("arrowup")}
            aria-label="walk up"
          >
            ▲
          </button>
          <button
            className="touch-btn left"
            onPointerDown={() => keys.current.add("arrowleft")}
            onPointerUp={() => keys.current.delete("arrowleft")}
            onPointerLeave={() => keys.current.delete("arrowleft")}
            aria-label="walk left"
          >
            ◀
          </button>
          <button
            className="touch-btn down"
            onPointerDown={() => keys.current.add("arrowdown")}
            onPointerUp={() => keys.current.delete("arrowdown")}
            onPointerLeave={() => keys.current.delete("arrowdown")}
            aria-label="walk down"
          >
            ▼
          </button>
          <button
            className="touch-btn right"
            onPointerDown={() => keys.current.add("arrowright")}
            onPointerUp={() => keys.current.delete("arrowright")}
            onPointerLeave={() => keys.current.delete("arrowright")}
            aria-label="walk right"
          >
            ▶
          </button>
        </div>

        <button className="touch-btn engage map-z" onClick={interact} aria-label="interact">
          Z
        </button>
      </div>

      {talk && (
        <Dialogue
          lines={talk}
          enemySprite={cleared ? undefined : enemy.sprite}
          accent={room.hue}
          onDone={() => {
            const wasOpening = fromOpening.current;
            fromOpening.current = false;
            setTalk(null);
            if (wasOpening) onOpeningDone();
          }}
        />
      )}
    </div>
  );
}
