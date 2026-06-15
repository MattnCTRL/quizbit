// How long the reveal (the moment you see if you were right) lingers before
// auto-advancing. Wrong answers always linger much longer so you can read the
// correct answer and learn from the mistake. You can also advance manually.

export type Pace = "learning" | "standard" | "speedrun";

export interface PaceConfig {
  id: Pace;
  label: string;
  glyph: string;
  blurb: string;
  /** ms to hold the reveal after a correct answer before auto-advancing. */
  revealCorrectMs: number;
  /** ms to hold the reveal after a wrong/timed-out answer. */
  revealWrongMs: number;
}

export const PACES: PaceConfig[] = [
  {
    id: "learning",
    label: "Learning",
    glyph: "🐣",
    blurb: "Plenty of time to read the explanation and absorb each answer.",
    revealCorrectMs: 3200,
    revealWrongMs: 8000,
  },
  {
    id: "standard",
    label: "Standard",
    glyph: "⚡",
    blurb: "A balanced rhythm — a moment to learn, then keep moving.",
    revealCorrectMs: 1900,
    revealWrongMs: 4600,
  },
  {
    id: "speedrun",
    label: "Speedrun",
    glyph: "🚀",
    blurb: "Minimal pauses for when you already know your stuff.",
    revealCorrectMs: 950,
    revealWrongMs: 2600,
  },
];

export const PACE_MAP: Record<Pace, PaceConfig> = PACES.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<Pace, PaceConfig>,
);

export const DEFAULT_PACE: Pace = "standard";

export function getPace(id: Pace | undefined): PaceConfig {
  return (id && PACE_MAP[id]) || PACE_MAP[DEFAULT_PACE];
}
