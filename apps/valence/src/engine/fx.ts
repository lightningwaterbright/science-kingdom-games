/**
 * Game feel: haptics, screen shake and particle bursts.
 * Feedback hangs off the audio cues, so every place that already plays a
 * "correct" or "wrong" sound gets the matching touch response automatically.
 */
import { audio, type Cue } from "./audio";
import { platform, type HapticKind } from "@/platform/bridge";

const HAPTIC_FOR: Partial<Record<Cue, HapticKind>> = {
  success: "success",
  fail: "error",
  triumph: "heavy",
  boss: "heavy",
  glass: "light",
};

let lastPointer = { x: 0, y: 0 };
let lastShake = 0;

export const fx = {
  haptics: true,
  motion: true,

  /** A critical failure: heavy buzz plus a short screen shake. */
  critical() {
    const now = Date.now();
    if (now - lastShake < 900) return;
    lastShake = now;
    if (fx.haptics) platform().haptic("heavy");
    const el = typeof document === "undefined" ? null : document.getElementById("game-main");
    if (!el || !fx.motion) return;
    el.classList.remove("fx-shake");
    void el.offsetWidth; // restart the animation
    el.classList.add("fx-shake");
    window.setTimeout(() => el.classList.remove("fx-shake"), 480);
  },

  burst(x = lastPointer.x, y = lastPointer.y) {
    if (typeof document === "undefined" || !fx.motion) return;
    const colors = ["#37cdf2", "#b6f24c", "#ffcf5c", "#ff8a4c", "#7dff8a"];
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement("span");
      dot.className = "fx-particle";
      const angle = (i / 18) * Math.PI * 2;
      const reach = 40 + Math.random() * 55;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", `${Math.cos(angle) * reach}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * reach + 18}px`);
      document.body.appendChild(dot);
      window.setTimeout(() => dot.remove(), 700);
    }
  },
};

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => (lastPointer = { x: e.clientX, y: e.clientY }), { passive: true });
  audio.onCue = (cue) => {
    const kind = HAPTIC_FOR[cue];
    if (kind && fx.haptics) platform().haptic(kind);
    if (cue === "success" || cue === "triumph") fx.burst();
  };
}
