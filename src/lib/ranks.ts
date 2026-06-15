// Rank / title progression awarded at the end of a run, based on score.

export interface Rank {
  /** Minimum score required to reach this rank. */
  min: number;
  title: string;
  glyph: string;
  /** Accent color (hex). */
  color: string;
  gradient: [string, string];
  blurb: string;
}

export const RANKS: Rank[] = [
  {
    min: 0,
    title: "Bit Beginner",
    glyph: "🌱",
    color: "#7ee787",
    gradient: ["#a8ffb0", "#3fb950"],
    blurb: "Every coder starts with a single bit. Welcome.",
  },
  {
    min: 500,
    title: "Syntax Scout",
    glyph: "🔍",
    color: "#79c0ff",
    gradient: ["#a5d6ff", "#388bfd"],
    blurb: "You're learning the lay of the land. Keep exploring.",
  },
  {
    min: 1200,
    title: "Loop Wrangler",
    glyph: "🔁",
    color: "#56d4dd",
    gradient: ["#7af0f7", "#1f9faf"],
    blurb: "Iteration is second nature to you now.",
  },
  {
    min: 2200,
    title: "Function Forger",
    glyph: "🔧",
    color: "#d2a8ff",
    gradient: ["#e2c4ff", "#a371f7"],
    blurb: "You compose clean, reusable logic with ease.",
  },
  {
    min: 3600,
    title: "Bug Hunter",
    glyph: "🐛",
    color: "#ffa657",
    gradient: ["#ffd0a0", "#f0883e"],
    blurb: "No defect escapes your watchful eye.",
  },
  {
    min: 5400,
    title: "Code Ninja",
    glyph: "🥷",
    color: "#ff7b72",
    gradient: ["#ffb3ae", "#f85149"],
    blurb: "Silent, precise, deadly efficient.",
  },
  {
    min: 7600,
    title: "Algorithm Ace",
    glyph: "♟️",
    color: "#a5d6ff",
    gradient: ["#cde8ff", "#58a6ff"],
    blurb: "Big-O bends to your will.",
  },
  {
    min: 10200,
    title: "Stack Sage",
    glyph: "📚",
    color: "#f0c674",
    gradient: ["#ffe6a0", "#e3b341"],
    blurb: "Wisdom from the frontend to the kernel.",
  },
  {
    min: 13500,
    title: "Kernel Wizard",
    glyph: "🧙",
    color: "#c297ff",
    gradient: ["#dcc4ff", "#8957e5"],
    blurb: "You speak to the machine in its native tongue.",
  },
  {
    min: 17500,
    title: "Grandmaster Architect",
    glyph: "👑",
    color: "#ffd34d",
    gradient: ["#fff1a8", "#ffb800"],
    blurb: "Legendary. Systems rise at your command.",
  },
];

export function rankForScore(score: number): Rank {
  let result = RANKS[0];
  for (const r of RANKS) {
    if (score >= r.min) result = r;
    else break;
  }
  return result;
}

export function nextRank(score: number): Rank | null {
  for (const r of RANKS) {
    if (score < r.min) return r;
  }
  return null;
}

/** 0..1 progress from the current rank toward the next. */
export function rankProgress(score: number): number {
  const current = rankForScore(score);
  const next = nextRank(score);
  if (!next) return 1;
  const span = next.min - current.min;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (score - current.min) / span));
}
