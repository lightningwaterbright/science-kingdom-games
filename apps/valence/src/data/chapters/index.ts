import { RNG } from "@/engine/rng";
import type { Chapter, ChapterProgress, GameState, GeneratedProblem, ProblemTemplate } from "./types";
import { ARCS } from "./types";
import { ARC1_CHAPTERS } from "./arc1";
import { ARC2_CHAPTERS } from "./arc2";
import { ARC3_CHAPTERS } from "./arc3";
import { ARC4_CHAPTERS } from "./arc4";
import { ARC5_CHAPTERS } from "./arc5";
import { PACKS } from "../packs";
import { toChapter } from "../packs/loader";

export const CHAPTERS: Chapter[] = [
  ...ARC1_CHAPTERS,
  ...ARC2_CHAPTERS,
  ...ARC3_CHAPTERS,
  ...ARC4_CHAPTERS,
  ...ARC5_CHAPTERS,
];

// JSON content packs: a broken pack is skipped, never allowed to crash the game.
for (const pack of PACKS) {
  try {
    const extra = toChapter(pack);
    if (CHAPTERS.some((c) => c.id === extra.id)) throw new Error(`duplicate chapter id ${extra.id}`);
    CHAPTERS.push(extra);
    ARCS[extra.arc - 1].chapters.push(extra.id);
  } catch (err) {
    console.error("Skipped content pack:", err);
  }
}

export const BY_ID: Record<number, Chapter> = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

export function chapter(id: number): Chapter {
  const c = BY_ID[id];
  if (!c) throw new Error(`Unknown chapter ${id}`);
  return c;
}

export { ARCS };

/** A chapter is playable once every prerequisite is completed. */
export function isUnlocked(state: GameState, id: number): boolean {
  const c = BY_ID[id];
  if (!c) return false;
  if (!state.settings.storyMode) return true; // Exam Sprint unlocks everything
  return c.prerequisites.every((p) => state.chapters[p]?.completed);
}

export function nextPlayable(state: GameState): number {
  const locked = CHAPTERS.filter((c) => !isUnlocked(state, c.id));
  const open = CHAPTERS.filter((c) => isUnlocked(state, c.id) && !state.chapters[c.id]?.completed);
  if (open.length > 0) return open[0].id;
  if (locked.length > 0) return locked[0].id;
  return 1;
}

/** Generate one problem instance from a template with a given seed. */
export function instantiate(template: ProblemTemplate, seed: number): GeneratedProblem {
  return template.make(new RNG(seed));
}

/** Build an arena set: every template once, in a shuffled order. */
export function buildArenaSet(chapterId: number, seed: number, count?: number): GeneratedProblem[] {
  const c = chapter(chapterId);
  const rng = new RNG(seed);
  const templates = rng.shuffled(c.arena.problems);
  const chosen = count ? templates.slice(0, Math.min(count, templates.length)) : templates;
  return chosen.map((t, i) => t.make(rng.fork(i * 977 + chapterId * 31 + 7)));
}

/** XP awarded for a completed chapter, scaled by mastery. */
export function xpFor(chapterId: number, masteryPct: number, bossBeaten: boolean): number {
  const base = 60 + chapterId * 6;
  return Math.round(base * (0.5 + masteryPct / 200) + (bossBeaten ? base * 0.8 : 0));
}

export function starsFor(correctFirstTry: number, total: number, bossBeaten: boolean): number {
  const ratio = total === 0 ? 0 : correctFirstTry / total;
  let stars = 1;
  if (ratio >= 0.5) stars = 2;
  if (ratio >= 0.7) stars = 3;
  if (ratio >= 0.85) stars = 4;
  if (ratio >= 0.95 && bossBeaten) stars = 5;
  return stars;
}

export function mergeProgress(prev: ChapterProgress | undefined, next: ChapterProgress): ChapterProgress {
  if (!prev) return next;
  return {
    ...next,
    stars: Math.max(prev.stars, next.stars),
    masteryPct: Math.max(prev.masteryPct, next.masteryPct),
    completed: prev.completed || next.completed,
    bossBeaten: prev.bossBeaten || next.bossBeaten,
    attempts: prev.attempts + next.attempts,
    correct: prev.correct + next.correct,
    discoveries: { ...prev.discoveries, ...next.discoveries },
  };
}
