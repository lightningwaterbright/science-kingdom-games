import type { ChapterProgress, GameState } from "@/data/chapters/types";
import { platform } from "@/platform/bridge";

export const SAVE_KEY = "project-valence-save-v1";

export const RANKS = [
  { xp: 0, name: "Scavenger", icon: "🪨" },
  { xp: 400, name: "Apprentice", icon: "⚗️" },
  { xp: 1200, name: "Lab Technician", icon: "🔬" },
  { xp: 2600, name: "Lab Architect", icon: "📐" },
  { xp: 4800, name: "Grand Chemist", icon: "🧪" },
  { xp: 8000, name: "Nobel Rebuilder", icon: "🏆" },
] as const;

export function rankFor(xp: number): { name: string; icon: string; index: number; nextXp: number | null } {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].xp) idx = i;
  const next = idx < RANKS.length - 1 ? RANKS[idx + 1].xp : null;
  return { name: RANKS[idx].name, icon: RANKS[idx].icon, index: idx, nextXp: next };
}

export function masteryTier(progress: ChapterProgress | undefined): {
  key: "none" | "bronze" | "silver" | "gold" | "diamond";
  label: string;
  color: string;
} {
  if (!progress || !progress.completed) return { key: "none", label: "Locked / Unexplored", color: "#4b5875" };
  const pct = progress.masteryPct ?? 0;
  const stars = progress.stars ?? 0;
  if (stars >= 5 && pct >= 92) return { key: "diamond", label: "Diamond", color: "#8ce8ff" };
  if (pct >= 80) return { key: "gold", label: "Gold", color: "#ffcf5c" };
  if (pct >= 62) return { key: "silver", label: "Silver", color: "#d7dfea" };
  return { key: "bronze", label: "Bronze", color: "#d08b52" };
}

export function emptyProgress(chapterId: number): ChapterProgress {
  return {
    chapterId,
    completed: false,
    bossBeaten: false,
    stars: 0,
    masteryPct: 0,
    discoveries: {},
    attempts: 0,
    correct: 0,
    lastPlayed: null,
  };
}

export function freshState(): GameState {
  return {
    version: 1,
    codename: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    xp: 0,
    badges: [],
    chapters: {},
    settings: { haptics: true, muted: false, strictSigFigs: false, storyMode: true, reducedFx: false },
    streak: { days: 0, lastDay: null },
    inventions: [],
    reviewedIds: [],
    checkpoints: {},
  };
}

export function loadState(): GameState {
  if (typeof window === "undefined") return freshState();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return { ...freshState(), ...parsed, settings: { ...freshState().settings, ...(parsed.settings ?? {}) } };
  } catch {
    return freshState();
  }
}

export function persistState(state: GameState) {
  if (typeof window === "undefined") return;
  try {
    const next = { ...state, updatedAt: Date.now() };
    const json = JSON.stringify(next);
    window.localStorage.setItem(SAVE_KEY, json);
    platform().persist(json);
  } catch {
    /* storage full or blocked — game still runs in-memory */
  }
}

export function exportState(state: GameState): string {
  return JSON.stringify({ ...state, updatedAt: Date.now() }, null, 2);
}

export function importState(json: string): GameState | null {
  try {
    const parsed = JSON.parse(json) as Partial<GameState>;
    // reject arbitrary JSON so a wrong file can never wipe progress
    if (typeof parsed !== "object" || parsed === null) return null;
    if (parsed.version !== 1 || typeof parsed.chapters !== "object" || typeof parsed.xp !== "number") return null;
    return { ...freshState(), ...parsed, settings: { ...freshState().settings, ...(parsed.settings ?? {}) } };
  } catch {
    return null;
  }
}

/** Weak-chapter picker for the Daily Emergency Alert (spaced repetition). */
export function weakestChapters(state: GameState, limit = 4): number[] {
  return Object.values(state.chapters)
    .filter((c) => c.attempts > 0)
    .sort((a, b) => (a.correct / Math.max(1, a.attempts)) - (b.correct / Math.max(1, b.attempts)))
    .slice(0, limit)
    .map((c) => c.chapterId);
}

export async function syncToServer(state: GameState): Promise<boolean> {
  try {
    const res = await fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codename: state.codename || "anonymous", state }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loadFromServer(codename: string): Promise<GameState | null> {
  try {
    const res = await fetch(`/api/save?codename=${encodeURIComponent(codename)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { state?: GameState };
    return data.state ?? null;
  } catch {
    return null;
  }
}
