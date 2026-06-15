"use client";

import { motion } from "motion/react";
import { LANGUAGES } from "@/lib/languages";
import type { LanguageId } from "@/lib/types";
import { sfx } from "@/lib/sound";

export default function LanguageSelectScreen({
  counts,
  total,
  onPick,
  onBack,
}: {
  counts: Record<string, number>;
  total: number;
  onPick: (scope: LanguageId | "surprise") => void;
  onBack: () => void;
}) {
  function pick(scope: LanguageId | "surprise") {
    sfx.unlock();
    sfx.play("select");
    onPick(scope);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-4xl px-5 pb-20 pt-6"
    >
      <button
        onClick={onBack}
        className="mb-5 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        ← Back
      </button>

      <h2 className="font-display text-3xl font-bold sm:text-4xl">
        Pick your <span className="text-gradient">language</span>
      </h2>
      <p className="mt-2 text-muted">Choose a track, or let fate decide.</p>

      {/* Surprise me */}
      <motion.button
        whileHover={{ y: -3, scale: 1.005 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => pick("surprise")}
        className="group relative mt-6 flex w-full items-center gap-4 overflow-hidden rounded-3xl border border-white/15 p-5 text-left"
        style={{
          background:
            "linear-gradient(110deg, rgba(167,139,250,0.22), rgba(34,211,238,0.18), rgba(244,114,182,0.2))",
        }}
      >
        <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 animate-pulse-glow" />
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-3xl backdrop-blur">
          🎲
        </span>
        <div className="flex-1">
          <div className="font-display text-xl font-bold text-ink">Surprise Me</div>
          <div className="text-sm text-muted">
            A wild mix from all {total.toLocaleString()} questions across every language.
          </div>
        </div>
        <span className="hidden text-2xl text-ink/60 transition-transform group-hover:translate-x-1 sm:block">
          →
        </span>
      </motion.button>

      {/* Language grid */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {LANGUAGES.map((l, i) => (
          <motion.button
            key={l.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.03 * i }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => pick(l.id)}
            className="group relative flex flex-col items-start gap-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition-colors hover:border-white/25"
          >
            <span
              className="grid h-11 w-11 place-items-center rounded-xl font-display text-base font-bold text-[#0a0a14] shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${l.gradient[0]}, ${l.gradient[1]})`,
              }}
            >
              {l.monogram}
            </span>
            <div>
              <div className="font-semibold leading-tight text-ink">{l.name}</div>
              <div className="text-xs text-muted">{l.blurb}</div>
            </div>
            <span className="mt-auto font-mono text-[0.65rem] text-muted/80">
              {(counts[l.id] ?? 0).toLocaleString()} questions
            </span>
            <span
              className="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-60"
              style={{ background: l.color }}
            />
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
