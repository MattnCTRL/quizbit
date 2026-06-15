import type { GameMode, RunResult } from "./types";
import { rankForScore } from "./ranks";
import { DEFAULT_PACE, type Pace } from "./pace";

const KEY = "quizbit:stats:v1";
const SETTINGS_KEY = "quizbit:settings:v1";

export interface Stats {
  gamesPlayed: number;
  bestScore: number;
  bestByMode: Partial<Record<GameMode, number>>;
  totalCorrect: number;
  totalAnswered: number;
  bestStreak: number;
  highestRankTitle: string;
  highestRankMin: number;
  lastPlayed: number;
}

export const EMPTY_STATS: Stats = {
  gamesPlayed: 0,
  bestScore: 0,
  bestByMode: {},
  totalCorrect: 0,
  totalAnswered: 0,
  bestStreak: 0,
  highestRankTitle: "",
  highestRankMin: -1,
  lastPlayed: 0,
};

export function loadStats(): Stats {
  if (typeof window === "undefined") return EMPTY_STATS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY_STATS;
    return { ...EMPTY_STATS, ...JSON.parse(raw) };
  } catch {
    return EMPTY_STATS;
  }
}

/** Merge a finished run into saved stats and persist. Returns the new stats and whether a personal best was set. */
export function recordRun(result: RunResult): {
  stats: Stats;
  isBest: boolean;
  isRankUp: boolean;
} {
  const prev = loadStats();
  const rank = rankForScore(result.score);
  const isBest = result.score > prev.bestScore;
  const isRankUp = rank.min > prev.highestRankMin;

  const next: Stats = {
    gamesPlayed: prev.gamesPlayed + 1,
    bestScore: Math.max(prev.bestScore, result.score),
    bestByMode: {
      ...prev.bestByMode,
      [result.mode]: Math.max(prev.bestByMode[result.mode] ?? 0, result.score),
    },
    totalCorrect: prev.totalCorrect + result.correct,
    totalAnswered: prev.totalAnswered + result.total,
    bestStreak: Math.max(prev.bestStreak, result.bestStreak),
    highestRankTitle: isRankUp ? rank.title : prev.highestRankTitle,
    highestRankMin: Math.max(prev.highestRankMin, rank.min),
    lastPlayed: Date.now(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  }
  return { stats: next, isBest, isRankUp };
}

export interface Settings {
  muted: boolean;
  pace: Pace;
}

export const DEFAULT_SETTINGS: Settings = { muted: false, pace: DEFAULT_PACE };

export function loadSettings(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}
