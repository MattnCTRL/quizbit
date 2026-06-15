// Core data model for Quizbit.

export type QuestionType =
  | "multiple-choice" // conceptual / terminology question (code optional)
  | "code-output" // "what does this print / evaluate to?"
  | "fill-blank" // code with a ____ placeholder, pick what completes it
  | "find-bug" // buggy code, pick the bug / the fix
  | "true-false"; // a statement, options are ["True", "False"]

export type LanguageId =
  | "javascript"
  | "typescript"
  | "python"
  | "java"
  | "cpp"
  | "csharp"
  | "go"
  | "rust"
  | "ruby"
  | "php"
  | "swift"
  | "kotlin"
  | "sql"
  | "html-css"
  | "bash"
  | "general";

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface Question {
  id: string;
  language: LanguageId;
  type: QuestionType;
  difficulty: Difficulty;
  /** The question text shown to the player. */
  prompt: string;
  /** Optional code snippet rendered in a syntax-highlighted block. */
  code?: string;
  /** Answer choices. 2 (true/false) up to 5 options. */
  options: string[];
  /** Index into `options` of the correct answer. */
  answer: number;
  /** Shown after the player answers — teaches the concept. */
  explanation: string;
  tags?: string[];
}

export type GameMode = "classic" | "marathon" | "timeattack";

export type Screen = "home" | "language" | "mode" | "playing" | "results";

/** A single answered question within a run, for the results recap. */
export interface AnswerRecord {
  question: Question;
  selected: number; // -1 means timed out / skipped
  correct: boolean;
  timeMs: number; // time taken to answer
  pointsAwarded: number;
}

export interface RunResult {
  mode: GameMode;
  language: LanguageId | "surprise";
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
  accuracy: number; // 0..1
  durationMs: number;
  records: AnswerRecord[];
}
