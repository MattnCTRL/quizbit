"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import type { RunResult } from "@/lib/types";
import type { CareerStats } from "@/lib/auth";
import { nextRank, rankForScore, rankProgress } from "@/lib/ranks";
import { getLanguage } from "@/lib/languages";
import { sfx } from "@/lib/sound";
import Button from "@/components/ui/Button";

const MODE_NAME: Record<string, string> = {
  classic: "Classic Run",
  marathon: "Marathon",
  timeattack: "Time Attack",
};

function celebrate() {
  const fire = (x: number, angle: number) =>
    confetti({
      particleCount: 70,
      spread: 65,
      angle,
      startVelocity: 55,
      origin: { x, y: 0.7 },
      colors: ["#a78bfa", "#22d3ee", "#f472b6", "#a3e635", "#fbbf24"],
      disableForReducedMotion: true,
    });
  fire(0.1, 60);
  fire(0.9, 120);
  setTimeout(() => {
    fire(0.2, 70);
    fire(0.8, 110);
  }, 220);
}

export default function ResultsScreen({
  result,
  isBest,
  isRankUp,
  signedIn,
  runSaved,
  career,
  onSignUpToSave,
  onLeaderboard,
  onPlayAgain,
  onNewGame,
  onHome,
}: {
  result: RunResult;
  isBest: boolean;
  isRankUp: boolean;
  signedIn: boolean;
  runSaved: boolean;
  career: CareerStats | null;
  onSignUpToSave: () => void;
  onLeaderboard: () => void;
  onPlayAgain: () => void;
  onNewGame: () => void;
  onHome: () => void;
}) {
  const rank = rankForScore(result.score);
  const next = nextRank(result.score);
  const progress = rankProgress(result.score);
  const accuracy = Math.round(result.accuracy * 100);
  const [copied, setCopied] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    sfx.play("levelup");
    celebrate();
  }, []);

  async function share() {
    const text = `I scored ${result.score.toLocaleString()} on QuizBit and ranked ${rank.glyph} ${rank.title}! Can you beat me?`;
    const url = "https://quizbit.nublear.com";
    try {
      if (navigator.share) {
        await navigator.share({ title: "QuizBit", text, url });
        return;
      }
    } catch {
      /* fall through to clipboard */
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  const missed = result.records.filter((r) => !r.correct);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto w-full max-w-xl px-5 pb-20 pt-8 text-center"
    >
      {isRankUp && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mb-4 w-fit rounded-full border border-amber/50 bg-amber/15 px-4 py-1.5 text-sm font-bold text-amber"
        >
          ⭐ New rank unlocked!
        </motion.div>
      )}

      {/* Rank badge */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 130, damping: 12, delay: 0.1 }}
        className="relative mx-auto grid h-36 w-36 place-items-center rounded-full"
        style={{
          background: `linear-gradient(135deg, ${rank.gradient[0]}, ${rank.gradient[1]})`,
          boxShadow: `0 0 60px -10px ${rank.color}`,
        }}
      >
        <div className="grid h-[8.2rem] w-[8.2rem] place-items-center rounded-full bg-[#0b0a16]">
          <span className="text-5xl">{rank.glyph}</span>
        </div>
        <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-dashed border-white/20" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-5 font-display text-3xl font-bold sm:text-4xl"
        style={{ color: rank.color }}
      >
        {rank.title}
      </motion.h2>
      <p className="mx-auto mt-1 max-w-sm text-pretty text-sm text-muted">
        {rank.blurb}
      </p>

      {/* Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6"
      >
        <div className="font-display text-6xl font-bold tabular-nums text-gradient">
          {result.score.toLocaleString()}
        </div>
        <div className="mt-1 flex items-center justify-center gap-2 text-sm text-muted">
          <span>{MODE_NAME[result.mode]}</span>
          <span>·</span>
          <span>
            {result.language === "surprise"
              ? "🎲 Surprise"
              : getLanguage(result.language).name}
          </span>
          {isBest && (
            <span className="rounded-full bg-emerald/20 px-2 py-0.5 text-xs font-bold text-emerald">
              ★ New best
            </span>
          )}
        </div>
      </motion.div>

      {/* Rank progress */}
      {next && (
        <div className="mx-auto mt-6 max-w-sm">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>{rank.title}</span>
            <span>
              {next.glyph} {next.title}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${rank.color}, ${next.color})`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ delay: 0.5, duration: 0.8 }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {(next.min - result.score).toLocaleString()} pts to next rank
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="mt-7 grid grid-cols-3 gap-3">
        <StatCard label="Accuracy" value={`${accuracy}%`} />
        <StatCard
          label="Correct"
          value={`${result.correct}/${result.total}`}
        />
        <StatCard label="Best streak" value={`${result.bestStreak}🔥`} />
      </div>

      {/* Save progress / account */}
      {!signedIn ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mt-6 rounded-2xl border border-violet/40 bg-gradient-to-br from-violet/15 to-cyan/10 p-4 text-left"
        >
          <div className="flex items-center gap-2 font-display font-bold text-ink">
            💾 Save your progress
          </div>
          <p className="mt-1 text-sm text-muted">
            Create a free account to keep a lifetime score, sync across devices,
            and climb the global leaderboard.
          </p>
          <div className="mt-3">
            <Button onClick={onSignUpToSave} full>
              Sign up to save this score
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald/30 bg-emerald/10 px-4 py-3 text-left"
        >
          <div>
            <div className="text-sm font-bold text-emerald">
              {runSaved ? "✓ Saved to your account" : "Saving…"}
            </div>
            {career && (
              <div className="text-xs text-muted">
                Lifetime score: {career.lifetimeScore.toLocaleString()}
              </div>
            )}
          </div>
          <button
            onClick={onLeaderboard}
            className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-white/10"
          >
            🏆 Leaderboard
          </button>
        </motion.div>
      )}

      {/* Actions */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button onClick={onPlayAgain} full className="max-w-xs">
          ↻ Play again
        </Button>
        <div className="flex w-full max-w-xs gap-3">
          <Button onClick={share} variant="outline" full>
            {copied ? "✓ Copied!" : "↗ Share"}
          </Button>
          <Button onClick={onNewGame} variant="outline" full>
            Change
          </Button>
        </div>
        <button
          onClick={onHome}
          className="mt-1 text-sm text-muted transition-colors hover:text-ink"
        >
          ⌂ Home
        </button>
      </div>

      {/* Review */}
      {missed.length > 0 && (
        <div className="mt-8 text-left">
          <button
            onClick={() => setShowReview((s) => !s)}
            className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-white/10"
          >
            <span>📖 Review {missed.length} you missed</span>
            <span>{showReview ? "▲" : "▼"}</span>
          </button>
          {showReview && (
            <div className="mt-3 space-y-3">
              {missed.map((r, i) => {
                const lang = getLanguage(r.question.language);
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="mb-1 text-xs font-semibold" style={{ color: lang.color }}>
                      {lang.name}
                    </div>
                    <p className="text-sm font-medium text-ink">
                      {r.question.prompt}
                    </p>
                    {r.question.code && (
                      <pre className="no-scrollbar mt-2 overflow-x-auto rounded-lg bg-black/40 p-2 font-mono text-xs text-ink/80">
                        {r.question.code}
                      </pre>
                    )}
                    <p className="mt-2 text-sm text-emerald">
                      ✓ {r.question.options[r.question.answer]}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {r.question.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl px-2 py-4">
      <div className="font-display text-xl font-bold text-ink sm:text-2xl">
        {value}
      </div>
      <div className="mt-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-muted">
        {label}
      </div>
    </div>
  );
}
