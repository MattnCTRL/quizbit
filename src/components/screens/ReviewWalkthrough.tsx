"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { AnswerRecord } from "@/lib/types";
import { getLanguage } from "@/lib/languages";
import { sfx } from "@/lib/sound";
import QuestionCard from "@/components/game/QuestionCard";

export default function ReviewWalkthrough({
  records,
  onClose,
}: {
  records: AnswerRecord[];
  onClose: () => void;
}) {
  const [i, setI] = useState(0);
  const total = records.length;
  const rec = records[i];
  const atEnd = i >= total - 1;

  const next = useCallback(() => {
    if (atEnd) {
      onClose();
      return;
    }
    sfx.play("select");
    setI((v) => Math.min(total - 1, v + 1));
  }, [atEnd, onClose, total]);

  const prev = useCallback(() => {
    setI((v) => Math.max(0, v - 1));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        prev();
      } else if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onClose]);

  if (!rec) return null;
  const lang = getLanguage(rec.question.language);
  const yourAnswer =
    rec.selected >= 0 ? rec.question.options[rec.selected] : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#07060f]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex min-h-full max-w-2xl flex-col px-4 py-5 sm:px-5">
        {/* header */}
        <div className="mb-4">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                📖 Learn from your misses
              </h2>
              <p className="text-xs text-muted">
                Mistake {i + 1} of {total} — here&apos;s how to nail it next time.
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close review"
              className="ml-auto grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted transition-colors hover:text-ink"
            >
              ✕
            </button>
          </div>
          {/* progress */}
          <div className="mt-3 flex gap-1.5">
            {records.map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 flex-1 rounded-full transition-colors"
                style={{
                  background:
                    idx <= i ? "var(--color-violet)" : "rgba(255,255,255,0.1)",
                }}
              />
            ))}
          </div>
        </div>

        {/* card */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -36 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="glass-strong rounded-3xl p-5 sm:p-7"
            >
              {/* your-answer recap */}
              <div className="mb-4 flex flex-wrap gap-2 text-sm">
                {yourAnswer ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose/40 bg-rose/10 px-3 py-1 font-medium text-rose">
                    ✕ You answered:{" "}
                    <span className="font-mono">{yourAnswer}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/10 px-3 py-1 font-medium text-amber">
                    ⏱ You ran out of time
                  </span>
                )}
              </div>

              <QuestionCard
                question={rec.question}
                lang={lang}
                phase="reveal"
                selected={rec.selected}
                onAnswer={() => {}}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* footer nav */}
        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={prev}
            disabled={i === 0}
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-semibold text-ink transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            ← Prev
          </button>
          <span className="flex-1 text-center text-xs text-muted">
            {i + 1} / {total}
          </span>
          <button
            onClick={next}
            className="rounded-2xl bg-gradient-to-r from-violet via-cyan to-magenta bg-[length:200%_auto] px-6 py-3 font-semibold text-[#0a0a14] shadow-glow transition-all hover:bg-[position:100%]"
          >
            {atEnd ? "Finish ✓" : "Next →"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
