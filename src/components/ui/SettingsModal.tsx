"use client";

import { motion } from "motion/react";
import { PACES } from "@/lib/pace";
import type { Settings } from "@/lib/storage";
import { sfx } from "@/lib/sound";

export default function SettingsModal({
  settings,
  onChange,
  onClose,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong w-full max-w-md rounded-3xl p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Settings</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>

        {/* Pace */}
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-ink">Pace</h3>
          <p className="mb-3 text-xs text-muted">
            How long each answer stays on screen before moving on. Wrong answers
            always linger longer so you can learn from them.
          </p>
          <div className="flex flex-col gap-2">
            {PACES.map((p) => {
              const active = settings.pace === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    sfx.unlock();
                    sfx.play("select");
                    onChange({ ...settings, pace: p.id });
                  }}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                    active
                      ? "border-violet/60 bg-violet/15"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
                  }`}
                >
                  <span className="text-2xl">{p.glyph}</span>
                  <span className="flex-1">
                    <span className="font-semibold text-ink">{p.label}</span>
                    <span className="block text-xs text-muted">{p.blurb}</span>
                  </span>
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full border ${
                      active
                        ? "border-violet bg-violet text-[#0a0a14]"
                        : "border-white/20"
                    }`}
                  >
                    {active && "✓"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sound */}
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div>
            <span className="font-semibold text-ink">Sound effects</span>
            <span className="block text-xs text-muted">Combos, correct & wrong cues</span>
          </div>
          <button
            onClick={() => {
              const next = !settings.muted;
              sfx.setMuted(next);
              if (!next) {
                sfx.unlock();
                sfx.play("correct");
              }
              onChange({ ...settings, muted: next });
            }}
            aria-label="Toggle sound"
            className={`relative h-7 w-12 rounded-full transition-colors ${
              settings.muted ? "bg-white/10" : "bg-emerald/70"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                settings.muted ? "left-1" : "left-6"
              }`}
            />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
