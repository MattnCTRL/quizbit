"use client";

import { useCallback, useEffect, useReducer } from "react";
import type { AnswerRecord, GameMode, LanguageId, Question } from "./types";
import { MODE_CONFIG, type ModeConfig, questionScore } from "./scoring";
import { buildInitialQueue, moreQuestions } from "./questions";
import { getPace, type Pace } from "./pace";

const TIME_PENALTY_MS = 5000; // time-attack wrong-answer penalty
const NOMINAL_TA_MS = 12000; // nominal answer window for time-attack speed bonus
const LOOKAHEAD = 6; // keep this many questions buffered ahead in endless modes
const TICK_MS = 100;

export type Phase = "question" | "reveal" | "over";

export interface RunState {
  mode: GameMode;
  scope: LanguageId | "surprise";
  cfg: ModeConfig;
  queue: Question[];
  index: number;
  phase: Phase;
  selected: number | null;
  lastCorrect: boolean | null;
  lastGain: number;
  score: number;
  streak: number;
  bestStreak: number;
  correct: number;
  answered: number;
  lives: number;
  records: AnswerRecord[];
  qElapsed: number; // ms spent on the current question
  globalRemaining: number; // ms left in the run (time-attack)
  startedAt: number;
  shakeId: number; // bumps on wrong answers to retrigger shake
  willEnd: boolean;
}

type Action =
  | { type: "TICK"; dt: number }
  | { type: "ANSWER"; choice: number }
  | { type: "NEXT" };

function init({
  scope,
  mode,
}: {
  scope: LanguageId | "surprise";
  mode: GameMode;
}): RunState {
  const cfg = MODE_CONFIG[mode];
  const queue = buildInitialQueue(scope, mode);
  return {
    mode,
    scope,
    cfg,
    queue,
    index: 0,
    phase: queue.length ? "question" : "over",
    selected: null,
    lastCorrect: null,
    lastGain: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    answered: 0,
    lives: cfg.lives,
    records: [],
    qElapsed: 0,
    globalRemaining: cfg.totalSeconds > 0 ? cfg.totalSeconds * 1000 : 0,
    startedAt: Date.now(),
    shakeId: 0,
    willEnd: false,
  };
}

function resolveAnswer(s: RunState, choice: number): RunState {
  const q = s.queue[s.index];
  const correct = choice >= 0 && choice === q.answer;
  const timed = s.cfg.perQuestionSeconds > 0;
  const totalMs = timed ? s.cfg.perQuestionSeconds * 1000 : NOMINAL_TA_MS;
  const remainingMs = Math.max(0, totalMs - s.qElapsed);
  const gain = correct
    ? questionScore({
        difficulty: q.difficulty,
        streak: s.streak,
        remainingMs,
        totalMs,
      })
    : 0;
  const streak = correct ? s.streak + 1 : 0;
  const lives = s.cfg.lives > 0 && !correct ? s.lives - 1 : s.lives;
  const answered = s.answered + 1;

  let globalRemaining = s.globalRemaining;
  if (s.mode === "timeattack" && !correct) {
    globalRemaining = Math.max(0, globalRemaining - TIME_PENALTY_MS);
  }

  const record: AnswerRecord = {
    question: q,
    selected: choice,
    correct,
    timeMs: s.qElapsed,
    pointsAwarded: gain,
  };

  let willEnd = false;
  if (s.cfg.lives > 0 && lives <= 0) willEnd = true;
  if (s.mode === "classic" && answered >= s.cfg.questionCount) willEnd = true;
  if (s.mode === "timeattack" && globalRemaining <= 0) willEnd = true;

  return {
    ...s,
    phase: "reveal",
    selected: choice,
    lastCorrect: correct,
    lastGain: gain,
    score: s.score + gain,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    correct: s.correct + (correct ? 1 : 0),
    answered,
    lives,
    globalRemaining,
    records: [...s.records, record],
    shakeId: s.shakeId + (correct ? 0 : 1),
    willEnd,
  };
}

function reducer(s: RunState, a: Action): RunState {
  switch (a.type) {
    case "TICK": {
      if (s.phase !== "question") return s;
      const qElapsed = s.qElapsed + a.dt;
      let globalRemaining = s.globalRemaining;
      if (s.cfg.totalSeconds > 0) {
        globalRemaining = s.globalRemaining - a.dt;
        if (globalRemaining <= 0) {
          return { ...s, qElapsed, globalRemaining: 0, phase: "over" };
        }
      }
      if (
        s.cfg.perQuestionSeconds > 0 &&
        qElapsed >= s.cfg.perQuestionSeconds * 1000
      ) {
        return resolveAnswer(
          { ...s, qElapsed: s.cfg.perQuestionSeconds * 1000, globalRemaining },
          -1,
        );
      }
      return { ...s, qElapsed, globalRemaining };
    }
    case "ANSWER": {
      if (s.phase !== "question") return s;
      return resolveAnswer(s, a.choice);
    }
    case "NEXT": {
      if (s.phase !== "reveal") return s;
      if (s.willEnd) return { ...s, phase: "over" };
      let queue = s.queue;
      const nextIndex = s.index + 1;
      if (s.mode !== "classic" && queue.length - nextIndex < LOOKAHEAD) {
        const recent = new Set(
          queue.slice(Math.max(0, queue.length - 14)).map((q) => q.id),
        );
        queue = [...queue, ...moreQuestions(s.scope, recent, 14)];
      }
      if (nextIndex >= queue.length) return { ...s, phase: "over" };
      return {
        ...s,
        queue,
        index: nextIndex,
        phase: "question",
        selected: null,
        lastCorrect: null,
        lastGain: 0,
        qElapsed: 0,
      };
    }
    default:
      return s;
  }
}

export function useQuizRun(
  scope: LanguageId | "surprise",
  mode: GameMode,
  pace: Pace,
) {
  const [state, dispatch] = useReducer(reducer, { scope, mode }, init);

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: "TICK", dt: TICK_MS }), TICK_MS);
    return () => clearInterval(id);
  }, []);

  // Auto-advance from the reveal screen. Wrong answers linger much longer so you
  // can read the correct answer and learn from the mistake. You can also advance
  // manually (the "Continue" button / Enter) at any time.
  const revealDelay = state.lastCorrect
    ? getPace(pace).revealCorrectMs
    : getPace(pace).revealWrongMs;

  useEffect(() => {
    if (state.phase !== "reveal") return;
    const id = setTimeout(() => dispatch({ type: "NEXT" }), revealDelay);
    return () => clearTimeout(id);
  }, [state.phase, state.index, revealDelay]);

  const answer = useCallback((choice: number) => {
    dispatch({ type: "ANSWER", choice });
  }, []);
  const next = useCallback(() => {
    dispatch({ type: "NEXT" });
  }, []);

  const current = state.queue[state.index];
  return { state, current, answer, next, revealDelay };
}
