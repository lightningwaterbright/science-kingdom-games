import { useEffect, useState } from "react";
import type { Progress } from "@/game/types";
import { ENEMIES } from "@/game/enemies";
import { ALL_QUESTIONS } from "@/game/questions";
import { ELEMENTS, ELEMENT_CAT_COLOR, FORMULAS } from "@/game/refdata";
import { PixelSprite } from "@/game/art";
import { audio } from "@/game/audio";

type Tab = "formulas" | "elements" | "bestiary" | "lessons";

const TABS: { id: Tab; label: string }[] = [
  { id: "formulas", label: "FORMULARIUM" },
  { id: "elements", label: "ELEMENTS" },
  { id: "bestiary", label: "BESTIARY" },
  { id: "lessons", label: "LESSONS" },
];

interface CodexProps {
  progress: Progress;
  onClose: () => void;
  onVolume: (volume: number) => void;
}

export function Codex({ progress, onClose, onVolume }: CodexProps) {
  const [tab, setTab] = useState<Tab>("formulas");
  const [element, setElement] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key.toLowerCase() === "c" || e.key.toLowerCase() === "x") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const learned = ALL_QUESTIONS.filter((q) => progress.learned.includes(q.id));

  return (
    <div className="codex-backdrop" onClick={onClose} role="presentation">
      <div className="codex" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Codex">
        <header className="codex-head">
          <h2>THE SLATE</h2>
          <div className="codex-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`codex-tab ${tab === t.id ? "on" : ""}`}
                onClick={() => {
                  audio.play("select");
                  setTab(t.id);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="codex-volume" title="Music and effects volume">
            <span>VOL</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress.volume * 100)}
              onChange={(e) => onVolume(Number(e.target.value) / 100)}
              aria-label="volume"
            />
          </label>
          <button className="codex-close" onClick={onClose} aria-label="close codex">
            ✕
          </button>
        </header>

        <div className="codex-body">
          {tab === "formulas" && (
            <div className="codex-list">
              {FORMULAS.map((f) => {
                const unlocked = progress.formulas.includes(f.id);
                return (
                  <article key={f.id} className={`card ${unlocked ? "" : "locked"}`}>
                    <div className="card-top">
                      <span className="card-sector">{f.sector}</span>
                      <span className="card-name">{unlocked ? f.name : "▮▮▮ locked ▮▮▮"}</span>
                    </div>
                    {unlocked ? (
                      <>
                        <pre className="card-formula">{f.formula}</pre>
                        <p className="card-small">{f.variables}</p>
                        <p className="card-trap">⚠ {f.trap}</p>
                      </>
                    ) : (
                      <p className="card-small">SPARE the monster that guards this formula to write it onto the slate.</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {tab === "elements" && (
            <div>
              <p className="codex-lead">Appendix shelf · tap an element for its numbers. All 118 exist; the slate carries the ones this story needs.</p>
              <div className="element-grid">
                {ELEMENTS.map((e) => (
                  <button
                    key={e.z}
                    className={`el ${element === e.z ? "on" : ""}`}
                    style={{ borderColor: ELEMENT_CAT_COLOR[e.cat] }}
                    onClick={() => {
                      audio.play("blip");
                      setElement(e.z);
                    }}
                  >
                    <span className="el-z">{e.z}</span>
                    <span className="el-sym" style={{ color: ELEMENT_CAT_COLOR[e.cat] }}>
                      {e.sym}
                    </span>
                    <span className="el-mass">{e.mass.toFixed(2)}</span>
                  </button>
                ))}
              </div>
              {element !== null && (
                <div className="el-detail">
                  {(() => {
                    const e = ELEMENTS.find((r) => r.z === element)!;
                    return (
                      <>
                        <strong>
                          {e.name} ({e.sym})
                        </strong>{" "}
                        · Z = {e.z} · {e.mass} g/mol · {e.cat}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {tab === "bestiary" && (
            <div className="codex-list">
              {Object.values(ENEMIES).map((e) => {
                const met = progress.seen.includes(e.id);
                const spared = progress.spared.includes(e.id);
                const mended = progress.mended.includes(e.id);
                return (
                  <article key={e.id} className={`card beast ${met ? "" : "locked"}`}>
                    <div className="beast-art">
                      <PixelSprite sprite={e.id === "aris" ? "aris" : e.sprite} scale={3} />
                    </div>
                    <div className="beast-body">
                      <div className="card-top">
                        <span className="card-name">{met ? e.name : "UNKNOWN"}</span>
                        <span className={`badge ${spared ? "b-spare" : mended ? "b-mend" : ""}`}>
                          {spared ? "SPARED" : mended ? "MENDED" : met ? "UNRESOLVED" : "—"}
                        </span>
                      </div>
                      {met && (
                        <>
                          <p className="card-small">{e.sector}</p>
                          <p className="card-small">{e.check}</p>
                          {spared && e.spare.ally && <p className="card-ally">ally · {e.spare.ally}</p>}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {tab === "lessons" && (
            <div className="codex-list">
              {learned.length === 0 && <p className="codex-lead">Answer a question correctly and its reasoning is written here forever.</p>}
              {learned.map((q) => (
                <article key={q.id} className="card">
                  <div className="card-top">
                    <span className="card-sector">{q.topic}</span>
                    <span className="card-name">{q.prompt}</span>
                  </div>
                  <p className="card-answer">→ {q.options[q.correct]}</p>
                  <p className="card-small">{q.explain}</p>
                </article>
              ))}
            </div>
          )}
        </div>
        <footer className="codex-foot">
          ESC / C to close · {progress.formulas.length}/{FORMULAS.length} formulas · {learned.length}/{ALL_QUESTIONS.length} lessons
        </footer>
      </div>
    </div>
  );
}
