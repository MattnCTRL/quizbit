import type { GameMode, LanguageId, Question, QuestionType } from "./types";
import seedRaw from "@/data/questions/seed.json";
import generatedRaw from "@/data/questions.generated.json";

const VALID_TYPES: QuestionType[] = [
  "multiple-choice",
  "code-output",
  "fill-blank",
  "find-bug",
  "true-false",
];

function isValidQuestion(q: unknown): q is Question {
  if (!q || typeof q !== "object") return false;
  const o = q as Record<string, unknown>;
  if (typeof o.id !== "string" || !o.id) return false;
  if (typeof o.language !== "string") return false;
  if (!VALID_TYPES.includes(o.type as QuestionType)) return false;
  if (typeof o.difficulty !== "number" || o.difficulty < 1 || o.difficulty > 5)
    return false;
  if (typeof o.prompt !== "string" || !o.prompt.trim()) return false;
  if (!Array.isArray(o.options) || o.options.length < 2) return false;
  if (!o.options.every((x) => typeof x === "string" && x.length > 0))
    return false;
  if (
    typeof o.answer !== "number" ||
    o.answer < 0 ||
    o.answer >= o.options.length
  )
    return false;
  if (typeof o.explanation !== "string" || !o.explanation.trim()) return false;
  return true;
}

function load(): Question[] {
  const merged = [
    ...(seedRaw as unknown[]),
    ...(generatedRaw as unknown[]),
  ].filter(isValidQuestion) as Question[];

  // De-duplicate by id, then by prompt+code signature.
  const byId = new Map<string, Question>();
  const sigs = new Set<string>();
  const out: Question[] = [];
  for (const q of merged) {
    if (byId.has(q.id)) continue;
    const sig = `${q.language}::${q.prompt.trim()}::${(q.code ?? "").trim()}`;
    if (sigs.has(sig)) continue;
    byId.set(q.id, q);
    sigs.add(sig);
    out.push(q);
  }
  return out;
}

export const ALL_QUESTIONS: Question[] = load();

export function countsByLanguage(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const q of ALL_QUESTIONS) {
    counts[q.language] = (counts[q.language] ?? 0) + 1;
  }
  return counts;
}

export const TOTAL_QUESTIONS = ALL_QUESTIONS.length;

// --- Selection helpers -----------------------------------------------------

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function deckFor(scope: LanguageId | "surprise"): Question[] {
  if (scope === "surprise") return ALL_QUESTIONS;
  const subset = ALL_QUESTIONS.filter((q) => q.language === scope);
  return subset.length > 0 ? subset : ALL_QUESTIONS;
}

/** Gentle difficulty ramp: roughly ascending but pleasantly mixed. */
function rampSort(deck: Question[]): Question[] {
  return deck
    .map((q) => ({ q, key: q.difficulty + Math.random() * 2.6 }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.q);
}

function pickByDifficulty(
  deck: Question[],
  difficulty: number,
  used: Set<string>,
): Question | null {
  // Prefer exact difficulty, expanding outward, preferring unused ids.
  for (let spread = 0; spread <= 4; spread++) {
    const candidates = deck.filter(
      (q) => Math.abs(q.difficulty - difficulty) === spread && !used.has(q.id),
    );
    if (candidates.length) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }
  return null;
}

const CLASSIC_RAMP = [1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5];

/** Build the initial ordered list of questions for a run. */
export function buildInitialQueue(
  scope: LanguageId | "surprise",
  mode: GameMode,
): Question[] {
  const deck = deckFor(scope);
  if (deck.length === 0) return [];

  if (mode === "classic") {
    const used = new Set<string>();
    const queue: Question[] = [];
    for (const d of CLASSIC_RAMP) {
      const pick = pickByDifficulty(deck, d, used);
      if (pick) {
        used.add(pick.id);
        queue.push(pick);
      }
    }
    // Top up / handle tiny decks by allowing repeats from a reshuffle.
    while (queue.length < CLASSIC_RAMP.length && deck.length > 0) {
      const extra = shuffle(deck).find((q) => !used.has(q.id)) ?? shuffle(deck)[0];
      used.add(extra.id);
      queue.push(extra);
    }
    return queue.slice(0, CLASSIC_RAMP.length);
  }

  // Endless modes (marathon, timeattack): ramped, shuffled full deck.
  return rampSort(deck);
}

/** Provide more questions for endless modes, avoiding recent repeats. */
export function moreQuestions(
  scope: LanguageId | "surprise",
  recentIds: Set<string>,
  count: number,
): Question[] {
  const deck = deckFor(scope);
  if (deck.length === 0) return [];
  const fresh = shuffle(deck.filter((q) => !recentIds.has(q.id)));
  if (fresh.length >= count) return fresh.slice(0, count);
  // Not enough unseen, so allow repeats from a fresh shuffle.
  return [...fresh, ...shuffle(deck)].slice(0, count);
}
