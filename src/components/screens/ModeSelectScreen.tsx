"use client";

import { motion } from "motion/react";
import type { GameMode, LanguageId } from "@/lib/types";
import type { Stats } from "@/lib/storage";
import { getLanguage } from "@/lib/languages";
import { sfx } from "@/lib/sound";

const MODES: {
  id: GameMode;
  name: string;
  icon: string;
  tagline: string;
  bullets: string[];
  accent: string;
}[] = [
  {
    id: "classic",
    name: "Classic Run",
    icon: "🎯",
    tagline: "The definitive test.",
    bullets: ["12 questions", "3 lives", "Ramping difficulty"],
    accent: "#a78bfa",
  },
  {
    id: "marathon",
    name: "Marathon",
    icon: "♾️",
    tagline: "How far can you go?",
    bullets: ["Endless questions", "3 lives", "Gets harder & faster"],
    accent: "#22d3ee",
  },
  {
    id: "timeattack",
    name: "Time Attack",
    icon: "⚡",
    tagline: "Beat the clock.",
    bullets: ["90 seconds", "No lives", "Wrong answers cost 5s"],
    accent: "#f472b6",
  },
];

export default function ModeSelectScreen({
  scope,
  stats,
  onPick,
  onBack,
}: {
  scope: LanguageId | "surprise";
  stats: Stats;
  onPick: (mode: GameMode) => void;
  onBack: () => void;
}) {
  const lang = scope === "surprise" ? null : getLanguage(scope);

  function pick(mode: GameMode) {
    sfx.unlock();
    sfx.play("select");
    onPick(mode);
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

      <div className="flex items-center gap-3">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">
          Choose a <span className="text-gradient">mode</span>
        </h2>
        <span
          className="rounded-full border px-3 py-1 text-xs font-semibold"
          style={
            lang
              ? {
                  borderColor: `${lang.color}55`,
                  background: `${lang.color}1a`,
                  color: lang.color,
                }
              : {
                  borderColor: "rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#ecebff",
                }
          }
        >
          {lang ? lang.name : "🎲 Surprise Me"}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {MODES.map((m, i) => {
          const best = stats.bestByMode[m.id] ?? 0;
          return (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i }}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => pick(m.id)}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-left transition-colors hover:border-white/25"
            >
              <span
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-3xl transition-opacity duration-300 group-hover:opacity-50"
                style={{ background: m.accent }}
              />
              <span className="text-4xl">{m.icon}</span>
              <h3 className="mt-3 font-display text-xl font-bold text-ink">
                {m.name}
              </h3>
              <p className="text-sm text-muted">{m.tagline}</p>
              <ul className="mt-4 space-y-1.5">
                {m.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-center gap-2 text-sm text-ink/85"
                  >
                    <span style={{ color: m.accent }}>▸</span>
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-xs text-muted">
                  {best > 0 ? `Best: ${best.toLocaleString()}` : "No record yet"}
                </span>
                <span
                  className="text-sm font-bold transition-transform group-hover:translate-x-1"
                  style={{ color: m.accent }}
                >
                  Start →
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
