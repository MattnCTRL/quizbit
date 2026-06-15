import type { Difficulty } from "./types";

// --- Scoring model ---------------------------------------------------------
// Each correct answer earns: base (by difficulty) * combo multiplier + time bonus.

export const BASE_PER_DIFFICULTY = 100;
export const MAX_TIME_BONUS = 80;

/** Combo multiplier grows with the current correct streak. */
export function comboMultiplier(streak: number): number {
  if (streak >= 10) return 3;
  if (streak >= 7) return 2.5;
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  if (streak >= 2) return 1.25;
  return 1;
}

/** Human label for the active multiplier, or null when at 1x. */
export function comboLabel(streak: number): string | null {
  const m = comboMultiplier(streak);
  return m > 1 ? `${m}×` : null;
}

/** Faster answers earn more, scaled 0..MAX_TIME_BONUS. */
export function timeBonus(remainingMs: number, totalMs: number): number {
  if (totalMs <= 0) return 0;
  const frac = Math.min(1, Math.max(0, remainingMs / totalMs));
  return Math.round(frac * MAX_TIME_BONUS);
}

export interface ScoreInput {
  difficulty: Difficulty;
  /** Streak BEFORE this answer (used to compute the multiplier earned). */
  streak: number;
  remainingMs: number;
  totalMs: number;
}

export function questionScore({
  difficulty,
  streak,
  remainingMs,
  totalMs,
}: ScoreInput): number {
  const base = BASE_PER_DIFFICULTY * difficulty;
  const mult = comboMultiplier(streak + 1);
  const bonus = timeBonus(remainingMs, totalMs);
  return Math.round(base * mult + bonus);
}

// --- Per-mode configuration ------------------------------------------------

export interface ModeConfig {
  /** Seconds allowed per question (0 = untimed). */
  perQuestionSeconds: number;
  /** Number of questions (0 = endless). */
  questionCount: number;
  /** Starting lives (0 = no lives system). */
  lives: number;
  /** Total seconds for the whole run (0 = no global timer). */
  totalSeconds: number;
}

export const MODE_CONFIG: Record<string, ModeConfig> = {
  classic: {
    perQuestionSeconds: 25,
    questionCount: 12,
    lives: 3,
    totalSeconds: 0,
  },
  marathon: {
    perQuestionSeconds: 20,
    questionCount: 0,
    lives: 3,
    totalSeconds: 0,
  },
  timeattack: {
    perQuestionSeconds: 0,
    questionCount: 0,
    lives: 0,
    totalSeconds: 90,
  },
};
