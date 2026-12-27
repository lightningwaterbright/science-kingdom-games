import type { Progress } from "./types";

const KEY = "chronos-two-phases-v1";

export function freshProgress(): Progress {
  return {
    version: 1,
    room: 0,
    hp: 30,
    maxHp: 30,
    clarity: 0,
    spared: [],
    mended: [],
    formulas: [],
    allies: [],
    learned: [],
    seen: [],
    items: { coffee: 2, bandage: 2 },
    muted: false,
    volume: 0.65,
    finished: "none",
    startedAt: Date.now(),
  };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    if (parsed.version !== 1) return freshProgress();
    const base = freshProgress();
    return {
      ...base,
      ...parsed,
      items: { ...base.items, ...(parsed.items ?? {}) },
    };
  } catch {
    return freshProgress();
  }
}

export function persistProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage blocked — the run still works in memory */
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
