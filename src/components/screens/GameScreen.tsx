"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { useQuizRun } from "@/lib/useQuizRun";
import { comboMultiplier } from "@/lib/scoring";
import { getLanguage } from "@/lib/languages";
import { sfx } from "@/lib/sound";
import type { Pace } from "@/lib/pace";
import type { GameMode, LanguageId, RunResult } from "@/lib/types";
import Hud from "@/components/game/Hud";
import QuestionCard from "@/components/game/QuestionCard";

function burst(intensity: number) {
  const count = Math.min(140, 50 + intensity * 22);
  confetti({
    particleCount: count,
    spread: 70,
    startVelocity: 38,
    origin: { y: 0.32 },
    colors: ["#a78bfa", "#22d3ee", "#f472b6", "#a3e635", "#fbbf24"],
    disableForReducedMotion: true,
  });
}

export default function GameScreen({
  scope,
  mode,
  pace,
  muted,
  onFinish,
  onQuit,
}: {
  scope: LanguageId | "surprise";
  mode: GameMode;
  pace: Pace;
  muted: boolean;
  onFinish: (result: RunResult) => void;
  onQuit: () => void;
}) {
  const { state, current, answer, next, revealDelay } = useQuizRun(
    scope,
    mode,
    pace,
  );
  const [shaking, setShaking] = useState(false);
  const prevMult = useRef(1);
  const finished = useRef(false);

  useEffect(() => {
    sfx.setMuted(muted);
  }, [muted]);

  // SFX + confetti + shake on each answer
  useEffect(() => {
    if (state.answered === 0) return;
    const rec = state.records[state.records.length - 1];
    if (!rec) return;
    if (rec.correct) {
      const mult = comboMultiplier(state.streak);
      if (mult > prevMult.current && mult > 1) {
        sfx.play("streak");
        burst(mult);
      } else {
        sfx.play("correct");
      }
      prevMult.current = mult;
    } else {
      sfx.play(rec.selected === -1 ? "timeout" : "wrong");
      prevMult.current = 1;
      setShaking(true);
      const t = setTimeout(() => setShaking(false), 430);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.answered]);

  // Advance from the reveal with Enter / Space / →
  useEffect(() => {
    if (state.phase !== "reveal") return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, next]);

  // Finish once
  useEffect(() => {
    if (state.phase !== "over" || finished.current) return;
    finished.current = true;
    sfx.play("gameover");
    const result: RunResult = {
      mode,
      language: scope,
      score: state.score,
      correct: state.correct,
      total: state.answered,
      bestStreak: state.bestStreak,
      accuracy: state.answered ? state.correct / state.answered : 0,
      durationMs: Date.now() - state.startedAt,
      records: state.records,
    };
    const t = setTimeout(() => onFinish(result), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  if (!current) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-muted">
        Loading questions…
      </div>
    );
  }

  const lang = getLanguage(current.language);
  const perQuestion = state.cfg.perQuestionSeconds > 0;
  const totalQMs = state.cfg.perQuestionSeconds * 1000;
  const qFrac = perQuestion ? Math.max(0, 1 - state.qElapsed / totalQMs) : 0;
  const showGlobal = state.cfg.totalSeconds > 0;
  const revealed = state.phase === "reveal";
  const wasRight = state.lastCorrect === true;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col px-4 pb-12 pt-5 sm:px-5">
      {/* top bar */}
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={onQuit}
          aria-label="Quit run"
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted transition-colors hover:text-ink"
        >
          ✕
        </button>
        <div className="relative flex-1">
          <Hud
            mode={mode}
            score={state.score}
            lives={state.lives}
            maxLives={state.cfg.lives}
            streak={state.streak}
            index={state.index}
            total={state.cfg.questionCount}
            qFrac={qFrac}
            perQuestion={perQuestion}
            globalSeconds={Math.max(0, Math.ceil(state.globalRemaining / 1000))}
            showGlobal={showGlobal}
          />
          <AnimatePresence>
            {revealed && wasRight && state.lastGain > 0 && (
              <motion.span
                key={state.answered}
                initial={{ opacity: 0, y: 0, scale: 0.8 }}
                animate={{ opacity: 1, y: -34, scale: 1.1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="pointer-events-none absolute left-0 top-6 font-display text-lg font-bold text-emerald"
              >
                +{state.lastGain}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* question */}
      <div className={shaking ? "animate-shake" : ""}>
        <AnimatePresence mode="wait">
          <motion.div
            key={state.index}
            initial={{ opacity: 0, x: 40, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.98 }}
            transition={{ duration: 0.26, ease: "easeOut" }}
            className="glass-strong rounded-3xl p-5 sm:p-7"
          >
            <QuestionCard
              question={current}
              lang={lang}
              phase={revealed ? "reveal" : "question"}
              selected={state.selected}
              onAnswer={answer}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Continue / auto-advance */}
      <div className="mt-4 h-12">
        <AnimatePresence>
          {revealed && (
            <motion.button
              key="continue"
              data-testid="continue"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              onClick={next}
              className={`relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border px-5 py-3 font-semibold transition-colors ${
                wasRight
                  ? "border-emerald/40 bg-emerald/10 text-emerald hover:bg-emerald/20"
                  : "border-violet/40 bg-violet/10 text-violet hover:bg-violet/20"
              }`}
            >
              <motion.span
                key={state.index}
                className="absolute inset-y-0 left-0 bg-white/10"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: revealDelay / 1000, ease: "linear" }}
              />
              <span className="relative z-10">
                {wasRight ? "Continue" : "Got it — continue"} →
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* hint */}
      <p className="mt-2 text-center text-xs text-muted/70">
        {revealed ? (
          <>
            {wasRight
              ? "Nice. "
              : "Take a sec to learn the correct answer above. "}
            Press{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.7rem]">
              Enter
            </kbd>{" "}
            to continue
          </>
        ) : (
          <>
            Press{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.7rem]">
              1
            </kbd>
            –
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.7rem]">
              4
            </kbd>{" "}
            or{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.7rem]">
              A
            </kbd>
            –
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.7rem]">
              D
            </kbd>{" "}
            to answer
          </>
        )}
      </p>
    </div>
  );
}
