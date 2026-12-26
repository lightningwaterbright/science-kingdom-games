"use client";

import { useMemo, useState } from "react";
import { audio } from "@/engine/audio";
import { SIM_META } from "@/data/sims";
import type { SimId } from "@/data/chapters/types";
import { CHAPTERS } from "@/data/chapters";
import { SimHost } from "./sims/registry";
import { Btn } from "./sims/common";

export function AnimationObservatory({
  unlockedChapters,
  onClose,
}: {
  unlockedChapters: number[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<{ id: SimId; variant?: string } | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SIM_META.filter((s) => {
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.blurb.toLowerCase().includes(q) ||
        s.chapters.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const lockedCount = useMemo(
    () => SIM_META.filter((s) => !s.chapters.split("·").some((c) => unlockedChapters.includes(parseInt(c.replace(/[^0-9]/g, ""), 10)))).length,
    [unlockedChapters],
  );

  return (
    <div className="panel rounded-2xl">
      <header className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/35 px-3 py-2">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-parchment-50">
          Animation Observatory
        </h2>
        <span className="rounded border border-acid-400/40 bg-acid-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-acid-400">
          {SIM_META.length} simulations · every chapter Ch.1–25
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <Btn tone="ghost" small onClick={onClose}>✕ close</Btn>
        </div>
      </header>

      <div className="grid gap-0 lg:grid-cols-[320px_1fr]">
        <aside className="max-h-[70vh] overflow-y-auto border-b border-white/10 bg-black/25 p-3 lg:border-b-0 lg:border-r">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search labs, chapters, phenomena…"
            className="eq mb-2 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-1.5 text-[12.5px] text-parchment-50 outline-none focus:border-spark-400/60"
          />
          <p className="mb-2 text-[11px] text-parchment-200/50">
            {lockedCount > 0
              ? `${lockedCount} lab(s) belong to chapters you have not reached — they are still playable here in Exam Sprint style.`
              : "All laboratories reachable. Combine variants side by side to compare mechanisms."}
          </p>
          <div className="space-y-1.5">
            {visible.map((s) => {
              const chapterIds = s.chapters
                .split("·")
                .map((c) => parseInt(c.replace(/[^0-9]/g, ""), 10))
                .filter((n) => !isNaN(n));
              const reached = chapterIds.some((c) => unlockedChapters.includes(c));
              const variants = s.variants ?? [{ key: "", label: "run lab", desc: s.blurb }];
              return (
                <div
                  key={s.id}
                  className={`rounded-lg border p-2 transition-colors ${
                    active?.id === s.id ? "border-spark-400/60 bg-spark-400/8" : "border-white/10 bg-black/30"
                  }`}
                >
                  <div className="flex items-baseline gap-1.5">
                    <span className="eq text-[9.5px] uppercase tracking-widest" style={{ color: reached ? "#b6f24c" : "#8d7551" }}>
                      {s.chapters}
                    </span>
                    <span className="font-display text-[12.5px] font-bold text-parchment-50">{s.title}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-parchment-200/60">{s.blurb}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {variants.map((v) => (
                      <Btn
                        key={v.key}
                        small
                        tone={active?.id === s.id && active.variant === v.key ? "spark" : "ghost"}
                        active={active?.id === s.id && active.variant === v.key}
                        title={v.desc}
                        onClick={() => {
                          audio.play("glass");
                          setActive({ id: s.id, variant: v.key || undefined });
                        }}
                      >
                        {v.label}
                      </Btn>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        <div className="min-h-[52vh] p-3">
          {active ? (
            <div key={`${active.id}-${active.variant ?? "base"}`}>
              <SimHost id={active.id} variant={active.variant} />
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-parchment-200/55">
                <span className="eq">{active.id}{active.variant ? `:${active.variant}` : ""}</span>
                <span>·</span>
                <span>
                  taught in{" "}
                  {SIM_META.find((s) => s.id === active.id)?.chapters.split("·").map((c) => parseInt(c.replace(/[^0-9]/g, ""), 10)).filter((n) => !isNaN(n)).map((n) => CHAPTERS.find((ch) => ch.id === n)?.title ?? `Ch.${n}`).join(" · ")}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[46vh] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/12 bg-black/20 p-6 text-center">
              <div className="a-floaty text-4xl">🔭</div>
              <h3 className="font-display text-lg font-bold text-parchment-50">Load any simulation, any time</h3>
              <p className="max-w-lg text-[13px] leading-relaxed text-parchment-200/65">
                The Observatory is the replay room for every animation in the chronicle: cathode rays, Rutherford
                scattering, Millikan's oil drop, quantum clouds, the potential-energy well, VSEPR springs, MO
                interference, unit cells and Bragg diffraction, Maxwell–Boltzmann statistics, Le Châtelier chambers,
                galvanic cells, fission chains, band gaps and DNA pairing. Pick a lab on the left — every lab is open
                here with all of its controls.
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {[
                  { id: "crt", label: "cathode ray" },
                  { id: "rutherford", label: "gold foil" },
                  { id: "bond", label: "energy well", variant: "well" },
                  { id: "vsepr", label: "VSEPR bench" },
                  { id: "reactor", label: "Le Châtelier", variant: "equilibrium" },
                  { id: "cell", label: "galvanic cell", variant: "galvanic" },
                  { id: "trends", label: "periodic tug-of-war" },
                  { id: "nuclear", label: "fission chain", variant: "chain" },
                ].map((q) => (
                  <Btn key={q.label} tone="spark" small onClick={() => setActive({ id: q.id as SimId, variant: q.variant })}>
                    {q.label}
                  </Btn>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
