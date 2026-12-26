"use client";

import { useState } from "react";
import { audio } from "@/engine/audio";

const LENSES = [
  { k: "macro", label: "MACRO", color: "#ff8a4c", icon: "👁", hint: "what you see in the lab and the world" },
  { k: "symbolic", label: "SYMBOLIC", color: "#ffcf5c", icon: "∑", hint: "the live equation, energy diagram and math" },
  { k: "micro", label: "MICRO", color: "#37cdf2", icon: "⚛", hint: "atoms, electron clouds, vectors, photons, ions in motion" },
] as const;

export type LensKey = (typeof LENSES)[number]["k"];

/**
 * Persistent three-level lens. Keeps the player connecting the observable
 * world, the symbolic representation and the particulate explanation — the
 * pedagogy spine of every chapter beat.
 */
export function MacroMicroLens({
  macro,
  symbolic,
  micro,
  compact,
}: {
  macro: string;
  symbolic: string;
  micro: string;
  compact?: boolean;
}) {
  const [lens, setLens] = useState<LensKey>("micro");
  const body = lens === "macro" ? macro : lens === "symbolic" ? symbolic : micro;
  const active = LENSES.find((l) => l.k === lens)!;

  return (
    <div className={`rounded-xl border bg-black/30 ${compact ? "p-2" : "p-3"}`} style={{ borderColor: active.color + "44" }}>
      <div className="mb-1.5 flex items-center gap-1">
        <span className="mr-1 text-[10px] font-bold uppercase tracking-widest text-parchment-200/45">
          three-level lens
        </span>
        {LENSES.map((l) => (
          <button
            key={l.k}
            type="button"
            onClick={() => { audio.play("click"); setLens(l.k); }}
            title={l.hint}
            className={`flex-1 rounded border px-1 py-0.5 text-[9.5px] font-bold tracking-wider transition-all ${
              lens === l.k ? "bg-white/10" : "border-white/10 bg-black/25 text-parchment-200/45 hover:text-parchment-100"
            }`}
            style={lens === l.k ? { borderColor: l.color, color: l.color } : undefined}
          >
            {l.icon} {l.label}
          </button>
        ))}
      </div>
      <p className={`leading-relaxed text-parchment-100/85 ${compact ? "text-[11.5px]" : "text-[12.5px]"}`}>
        <span className="eq mr-1" style={{ color: active.color }}>
          {active.label}:
        </span>
        {lens === "symbolic" ? <span className="eq">{body}</span> : body}
      </p>
    </div>
  );
}
