import type { Progress } from "./types";

const KEY = "chronos-two-phases-v1";
const SETTINGS_KEY = "chronos-settings-v1";

/** audio preferences outlive a run: erasing the slate should not un-mute you */
export interface Settings {
  muted: boolean;
  volume: number;
}

function loadSettings(): Settings | null {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const volume = typeof parsed.volume === "number" ? Math.max(0, Math.min(1, parsed.volume)) : 0.65;
    return { muted: Boolean(parsed.muted), volume };
  } catch {
    return null;
  }
}

function persistSettings(settings: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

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
    const settings = loadSettings();
    return {
      ...base,
      ...parsed,
      items: { ...base.items, ...(parsed.items ?? {}) },
      ...(settings ? { muted: settings.muted, volume: settings.volume } : {}),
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
  persistSettings({ muted: p.muted, volume: p.volume });
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
