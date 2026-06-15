"use client";

import { motion } from "motion/react";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import type { Stats } from "@/lib/storage";
import { rankForScore } from "@/lib/ranks";

const FEATURES = [
  { icon: "🧩", title: "5 challenge types", desc: "Output, bugs, blanks & more" },
  { icon: "🌐", title: "16 languages", desc: "Or hit Surprise Me" },
  { icon: "🔥", title: "Combo scoring", desc: "Chain answers, multiply points" },
  { icon: "👑", title: "Climb the ranks", desc: "Bit Beginner → Architect" },
];

export default function HomeScreen({
  stats,
  totalQuestions,
  onStart,
}: {
  stats: Stats;
  totalQuestions: number;
  onStart: () => void;
}) {
  const hasHistory = stats.gamesPlayed > 0;
  const rank = rankForScore(stats.bestScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-5 pb-16 pt-10 text-center sm:pt-16"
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
        A fast, fun quiz arcade for developers. Answer, combo, and climb — from
        your first <span className="font-mono text-ink">println</span> to kernel
        wizardry.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-8"
      >
        <Button onClick={onStart} className="text-lg">
          ▶ Play now
        </Button>
        <p className="mt-3 font-mono text-xs text-muted">
          {totalQuestions.toLocaleString()}+ questions · free · no sign-up
        </p>
      </motion.div>

      {hasHistory && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="glass mt-8 flex w-full items-center justify-around gap-2 rounded-2xl px-4 py-3"
        >
          <Stat label="Best score" value={stats.bestScore.toLocaleString()} />
          <Divider />
          <Stat label="Top rank" value={`${rank.glyph} ${rank.title}`} small />
          <Divider />
          <Stat label="Games" value={String(stats.gamesPlayed)} />
        </motion.div>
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
