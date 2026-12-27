import { useEffect, useRef } from "react";
import type { Wave } from "@/game/types";
import { audio } from "@/game/audio";

/* ═══════════════════════════════════════════════════════════════════════════
   THE BATTLE BOX — a tiny bullet-hell engine on a canvas.
   Your SOUL is the heart. Everything else is an ion, a spark, a crack or a
   mouthful of rust. Survive the wave and the turn is yours again.
   ═══════════════════════════════════════════════════════════════════════════ */

const W = 320;
const H = 168;
const SCALE = 2;

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  glyph: NonNullable<Wave["glyph"]>;
  homing?: boolean;
  orbit?: { cx: number; cy: number; radius: number; angle: number; omega: number };
  life: number;
}

const GLYPH_COLOR: Record<NonNullable<Wave["glyph"]>, string> = {
  ion: "#7fe4ff",
  spark: "#ffd166",
  crack: "#e8f1ff",
  rust: "#e0763a",
  germ: "#b6ff5a",
  shard: "#c9a6ff",
};

interface BulletBoxProps {
  wave: Wave;
  /** percentage reduction of incoming damage from ACT commands */
  weaken: number;
  onDamage: (amount: number) => void;
  onEnd: () => void;
  paused?: boolean;
}

export function BulletBox({ wave, weaken, onDamage, onEnd, paused }: BulletBoxProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const state = useRef({ onDamage, onEnd, weaken, paused });
  state.current = { onDamage, onEnd, weaken, paused };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const soul = { x: W / 2, y: H * 0.75 };
    const target = { x: soul.x, y: soul.y, active: false };
    const keys = new Set<string>();
    const bullets: Bullet[] = [];
    let spawnAcc = 0;
    let elapsed = 0;
    let iframes = 0;
    let hurtFlash = 0;
    let orbitAngle = 0;
    let sideLeft = true;
    let raf = 0;
    let last = performance.now();
    let finished = false;

    const spawn = () => {
      const speed = wave.speed;
      const dmg = Math.max(1, Math.round(wave.dmg * (1 - state.current.weaken / 100)));
      const glyph = wave.glyph ?? "ion";
      switch (wave.pattern) {
        case "rain": {
          bullets.push({ x: 10 + Math.random() * (W - 20), y: -6, vx: (Math.random() - 0.5) * 30, vy: speed, r: 4, dmg, glyph, life: 12 });
          break;
        }
        case "sides": {
          sideLeft = !sideLeft;
          bullets.push({
            x: sideLeft ? -6 : W + 6,
            y: 12 + Math.random() * (H - 24),
            vx: sideLeft ? speed : -speed,
            vy: (Math.random() - 0.5) * 24,
            r: 4,
            dmg,
            glyph,
            life: 12,
          });
          break;
        }
        case "spiral": {
          orbitAngle += 0.7;
          const n = 2;
          for (let i = 0; i < n; i++) {
            const a = orbitAngle + (i * Math.PI * 2) / n;
            bullets.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 3.5, dmg, glyph, life: 12 });
          }
          break;
        }
        case "walls": {
          const fromLeft = Math.random() > 0.5;
          const gap = 26 + Math.random() * (H - 90);
          const step = 9;
          for (let y = 4; y < H - 4; y += step) {
            if (Math.abs(y - gap) < 26) continue;
            bullets.push({
              x: fromLeft ? -6 : W + 6,
              y,
              vx: fromLeft ? speed : -speed,
              vy: 0,
              r: 4,
              dmg,
              glyph,
              life: 12,
            });
          }
          break;
        }
        case "homing": {
          const edge = Math.floor(Math.random() * 4);
          const pos =
            edge === 0
              ? { x: Math.random() * W, y: -6 }
              : edge === 1
                ? { x: W + 6, y: Math.random() * H }
                : edge === 2
                  ? { x: Math.random() * W, y: H + 6 }
                  : { x: -6, y: Math.random() * H };
          const ang = Math.atan2(soul.y - pos.y, soul.x - pos.x);
          bullets.push({ x: pos.x, y: pos.y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 4.5, dmg, glyph, homing: true, life: 14 });
          break;
        }
        case "orbit": {
          const radius = 26 + Math.random() * 46;
          const angle = Math.random() * Math.PI * 2;
          const omega = (Math.random() > 0.5 ? 1 : -1) * (1.1 + Math.random() * 0.6);
          bullets.push({
            x: W / 2 + Math.cos(angle) * radius,
            y: H / 2 + Math.sin(angle) * radius,
            vx: 0,
            vy: 0,
            r: 4,
            dmg,
            glyph,
            life: 14,
            orbit: { cx: W / 2, cy: H / 2, radius, angle, omega },
          });
          break;
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
        e.preventDefault();
        keys.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());

    const pointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;
      target.x = Math.max(6, Math.min(W - 6, px));
      target.y = Math.max(6, Math.min(H - 6, py));
      target.active = true;
    };
    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      pointer(e);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.buttons > 0 || e.pointerType === "touch") pointer(e);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);

    const drawSoul = (x: number, y: number, blink: boolean) => {
      const pattern = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
      const px = Math.round(x) - 3;
      const py = Math.round(y) - 3;
      ctx.fillStyle = blink ? "#ffb3c1" : "#ff2d55";
      pattern.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === "1") ctx.fillRect(px + rx, py + ry, 1, 1);
        }
      });
    };

    const drawBullet = (b: Bullet) => {
      const color = GLYPH_COLOR[b.glyph];
      const x = Math.round(b.x);
      const y = Math.round(b.y);
      ctx.fillStyle = color;
      switch (b.glyph) {
        case "ion":
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x - 1, y - 1, 2, 2);
          break;
        case "spark":
          ctx.fillRect(x - 1, y - 3, 2, 6);
          ctx.fillRect(x - 3, y - 1, 6, 2);
          break;
        case "crack":
          ctx.fillRect(x - 3, y - 1, 6, 2);
          ctx.fillRect(x - 1, y - 3, 2, 6);
          ctx.fillStyle = "#94a7c4";
          ctx.fillRect(x - 1, y - 1, 2, 2);
          break;
        case "rust":
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.fillStyle = "#7c3b17";
          ctx.fillRect(x - 1, y + 1, 2, 2);
          break;
        case "germ":
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.fillStyle = "#1d3a24";
          ctx.fillRect(x - 1, y - 1, 1, 1);
          ctx.fillRect(x + 1, y, 1, 1);
          break;
        case "shard":
          ctx.fillRect(x - 2, y - 3, 4, 3);
          ctx.fillRect(x - 1, y, 2, 3);
          break;
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (state.current.paused) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        return;
      }
      elapsed += dt;
      iframes = Math.max(0, iframes - dt);
      hurtFlash = Math.max(0, hurtFlash - dt);

      // movement
      const sp = 112;
      let dx = 0;
      let dy = 0;
      if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
      if (keys.has("arrowright") || keys.has("d")) dx += 1;
      if (keys.has("arrowup") || keys.has("w")) dy -= 1;
      if (keys.has("arrowdown") || keys.has("s")) dy += 1;
      if (dx || dy) {
        target.active = false;
        const len = Math.hypot(dx, dy) || 1;
        soul.x += (dx / len) * sp * dt;
        soul.y += (dy / len) * sp * dt;
      } else if (target.active) {
        const ddx = target.x - soul.x;
        const ddy = target.y - soul.y;
        const dist = Math.hypot(ddx, ddy);
        const stepLen = sp * 1.6 * dt;
        if (dist > stepLen) {
          soul.x += (ddx / dist) * stepLen;
          soul.y += (ddy / dist) * stepLen;
        } else {
          soul.x = target.x;
          soul.y = target.y;
        }
      }
      soul.x = Math.max(6, Math.min(W - 6, soul.x));
      soul.y = Math.max(6, Math.min(H - 6, soul.y));

      // spawn
      spawnAcc += dt * wave.rate;
      while (spawnAcc >= 1 && elapsed < wave.duration + 2) {
        spawnAcc -= 1;
        spawn();
      }

      // move bullets
      for (const b of bullets) {
        if (b.orbit) {
          b.orbit.angle += b.orbit.omega * dt;
          b.x = b.orbit.cx + Math.cos(b.orbit.angle) * b.orbit.radius;
          b.y = b.orbit.cy + Math.sin(b.orbit.angle) * b.orbit.radius * 0.62;
        } else {
          if (b.homing) {
            const ang = Math.atan2(soul.y - b.y, soul.x - b.x);
            const cur = Math.atan2(b.vy, b.vx);
            let diff = ang - cur;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const turn = Math.max(-1.9 * dt, Math.min(1.9 * dt, diff));
            const speed = Math.hypot(b.vx, b.vy);
            b.vx = Math.cos(cur + turn) * speed;
            b.vy = Math.sin(cur + turn) * speed;
          }
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }
        b.life -= dt;
      }
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        if (b.life <= 0 || b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) bullets.splice(i, 1);
      }

      // collision
      if (iframes <= 0) {
        for (const b of bullets) {
          if (Math.hypot(b.x - soul.x, b.y - soul.y) < b.r + 3.4) {
            iframes = 1.05;
            hurtFlash = 0.25;
            audio.play("hurt");
            state.current.onDamage(b.dmg);
            break;
          }
        }
      }

      // draw
      ctx.fillStyle = hurtFlash > 0 ? "#2a0a12" : "#000000";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(255,255,255,0.10)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      bullets.forEach(drawBullet);
      drawSoul(soul.x, soul.y, iframes > 0 && Math.floor(iframes * 12) % 2 === 0);

      if (!finished && elapsed >= wave.duration) {
        finished = true;
        state.current.onEnd();
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
    };
  }, [wave]);

  return (
    <div className="bbox-shell">
      <canvas ref={canvasRef} className="bbox-canvas" aria-label="Dodge the incoming hazards" />
      <div className="bbox-label">
        <span>DODGE</span>
        <span className="bbox-sub">move with arrows / WASD · drag on touch</span>
      </div>
    </div>
  );
}
