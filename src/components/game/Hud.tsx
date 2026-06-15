"use client";

import { motion } from "motion/react";
import { comboMultiplier } from "@/lib/scoring";
import type { GameMode } from "@/lib/types";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" className="shrink-0">
      <path
        d="M12 21s-7.5-4.6-10-9.2C.6 9 1.6 5.7 4.6 4.8 6.8 4.1 9 5 12 8c3-3 5.2-3.9 7.4-3.2 3 .9 4 4.2 2.6 7C19.5 16.4 12 21 12 21z"
        fill={filled ? "#fb7185" : "transparent"}
        stroke={filled ? "#fb7185" : "rgba(255,255,255,0.25)"}
        strokeWidth="1.6"
      />
    </svg>
  );
}

export default function Hud({
  mode,
  score,
  lives,
  maxLives,
  streak,
  index,
  total,
  qFrac,
  perQuestion,
  globalSeconds,
  showGlobal,
}: {
  mode: GameMode;
  score: number;
  lives: number;
  maxLives: number;
  streak: number;
  index: number;
  total: number;
  qFrac: number; // remaining fraction 0..1
  perQuestion: boolean;
  globalSeconds: number;
  showGlobal: boolean;
}) {
  const mult = comboMultiplier(streak);
  const barColor =
    qFrac > 0.5 ? "#34d399" : qFrac > 0.22 ? "#fbbf24" : "#fb7185";
  const lowTime = showGlobal && globalSeconds <= 10;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-3">
        {/* Score */}
        <div className="flex flex-col">
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-muted">
            Score
          </span>
          <span className="font-display text-2xl font-bold tabular-nums text-ink sm:text-3xl">
            {score.toLocaleString()}
          </span>
        </div>

        {/* Combo */}
        <div className="flex flex-1 items-center justify-center">
          {mult > 1 && (
            <motion.div
              key={mult}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1.5 rounded-full border border-amber/50 bg-amber/15 px-3 py-1"
            >
              <span className="text-sm">🔥</span>
              <span className="font-display text-sm font-bold text-amber">
                {mult}× combo
              </span>
            </motion.div>
          )}
        </div>

        {/* Right status */}
        <div className="flex flex-col items-end">
          {showGlobal ? (
            <>
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-muted">
                Time
              </span>
              <motion.span
                animate={lowTime ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                transition={{ duration: 0.6, repeat: lowTime ? Infinity : 0 }}
                className={`font-display text-2xl font-bold tabular-nums sm:text-3xl ${
                  lowTime ? "text-rose" : "text-cyan"
                }`}
              >
                {globalSeconds}s
              </motion.span>
            </>
          ) : maxLives > 0 ? (
            <>
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-muted">
                {mode === "classic" ? `Q ${Math.min(index + 1, total)}/${total}` : "Lives"}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: maxLives }).map((_, i) => (
                  <Heart key={i} filled={i < lives} />
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Per-question timer bar */}
      {perQuestion && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <motion.div
            className="h-full rounded-full"
            style={{ background: barColor }}
            animate={{ width: `${Math.max(0, qFrac) * 100}%` }}
            transition={{ duration: 0.1, ease: "linear" }}
          />
        </div>
      )}

      {/* Classic progress bar */}
      {!perQuestion && !showGlobal && mode === "classic" && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet to-cyan transition-all"
            style={{ width: `${(Math.min(index, total) / total) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
