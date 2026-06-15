"use client";

import { motion } from "motion/react";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import DevPulse from "@/components/home/DevPulse";
import type { Stats } from "@/lib/storage";
import type { CareerStats } from "@/lib/auth";
import { rankForScore } from "@/lib/ranks";

const FEATURES = [
  { icon: "📖", title: "Learn as you play", desc: "Every answer explained" },
  { icon: "🌐", title: "16 languages", desc: "Or hit Surprise Me" },
  { icon: "🔥", title: "Combo scoring", desc: "Chain answers, multiply points" },
  { icon: "👑", title: "Climb the ranks", desc: "Bit Beginner → Architect" },
];

export default function HomeScreen({
  stats,
  career,
  signedIn,
  totalQuestions,
  onStart,
  onLeaderboard,
  onSignIn,
}: {
  stats: Stats;
  career: CareerStats | null;
  signedIn: boolean;
  totalQuestions: number;
  onStart: () => void;
  onLeaderboard: () => void;
  onSignIn: () => void;
}) {
  const localHistory = stats.gamesPlayed > 0;
  const showCareer = signedIn && career && career.gamesPlayed > 0;
  const bestForRank = showCareer ? career!.bestScore : stats.bestScore;
  const rank = rankForScore(bestForRank);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-5 pb-16 pt-8 text-center sm:pt-12"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.05, type: "spring", stiffness: 140, damping: 14 }}
      >
        <Logo size="lg" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-8 text-balance font-display text-3xl font-bold leading-tight sm:text-5xl"
      >
        Level up your <span className="text-gradient">code knowledge</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-4 max-w-md text-pretty text-base text-muted sm:text-lg"
      >
        A fast, fun way to learn — every question teaches you something, with the
        answer explained the moment you respond. Combo, climb, and actually
        remember it.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-8 flex flex-col items-center gap-3"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button onClick={onStart} className="text-lg">
            ▶ Play now
          </Button>
          <Button onClick={onLeaderboard} variant="outline">
            🏆 Leaderboard
          </Button>
        </div>
        <p className="font-mono text-xs text-muted">
          {totalQuestions.toLocaleString()}+ questions · free · no sign-up
          required
        </p>
      </motion.div>

      {showCareer ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="glass mt-8 flex w-full items-center justify-around gap-2 rounded-2xl px-4 py-3"
        >
          <Stat label="Lifetime" value={career!.lifetimeScore.toLocaleString()} />
          <Divider />
          <Stat label="Rank" value={`${rank.glyph} ${rank.title}`} small />
          <Divider />
          <Stat label="Games" value={String(career!.gamesPlayed)} />
        </motion.div>
      ) : localHistory ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="mt-8 w-full"
        >
          <div className="glass flex w-full items-center justify-around gap-2 rounded-2xl px-4 py-3">
            <Stat label="Best score" value={stats.bestScore.toLocaleString()} />
            <Divider />
            <Stat label="Top rank" value={`${rank.glyph} ${rank.title}`} small />
            <Divider />
            <Stat label="Games" value={String(stats.gamesPlayed)} />
          </div>
          {!signedIn && (
            <button
              onClick={onSignIn}
              className="mt-3 text-sm text-muted transition-colors hover:text-ink"
            >
              Sign in to save your progress &amp; compete →
            </button>
          )}
        </motion.div>
      ) : (
        !signedIn && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            onClick={onSignIn}
            className="mt-6 text-sm text-muted transition-colors hover:text-ink"
          >
            Have an account? Sign in to sync your progress →
          </motion.button>
        )
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="glass flex flex-col items-center gap-1 rounded-2xl px-3 py-4 text-center"
          >
            <span className="text-2xl">{f.icon}</span>
            <span className="text-sm font-semibold text-ink">{f.title}</span>
            <span className="text-xs text-muted">{f.desc}</span>
          </div>
        ))}
      </motion.div>

      <DevPulse />
    </motion.div>
  );
}

function Stat({
  label,
  value,
  small,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-muted">
        {label}
      </span>
      <span
        className={`font-display font-bold text-ink ${small ? "text-sm" : "text-lg"}`}
      >
        {value}
      </span>
    </div>
  );
}

function Divider() {
  return <span className="h-8 w-px bg-white/10" />;
}
