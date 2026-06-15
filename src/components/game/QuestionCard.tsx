"use client";

import { memo, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Question } from "@/lib/types";
import type { LanguageMeta } from "@/lib/languages";
import CodeBlock from "./CodeBlock";
import AnswerOption from "./AnswerOption";

const TYPE_LABEL: Record<Question["type"], string> = {
  "multiple-choice": "Concept",
  "code-output": "Predict the Output",
  "fill-blank": "Fill the Blank",
  "find-bug": "Find the Bug",
  "true-false": "True or False",
};

const DIFF_LABEL = ["", "Rookie", "Easy", "Medium", "Hard", "Expert"];

function QuestionCard({
  question,
  lang,
  phase,
  selected,
  onAnswer,
}: {
  question: Question;
  lang: LanguageMeta;
  phase: "question" | "reveal";
  selected: number | null;
  onAnswer: (i: number) => void;
}) {
  const revealed = phase === "reveal";
  const mono =
    question.type === "code-output" || question.type === "fill-blank";
  const shortOpts = question.options.every((o) => o.length <= 16);
  const twoCol = question.options.length >= 3 && shortOpts;
  const isTF = question.type === "true-false";

  useEffect(() => {
    if (revealed) return;
    function onKey(e: KeyboardEvent) {
      const n = question.options.length;
      let idx = -1;
      if (e.key >= "1" && e.key <= "9") idx = Number(e.key) - 1;
      else {
        const a = e.key.toLowerCase();
        if (a >= "a" && a <= "e") idx = a.charCodeAt(0) - 97;
      }
      if (idx >= 0 && idx < n) {
        e.preventDefault();
        onAnswer(idx);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, question.options.length, onAnswer]);

  return (
    <div className="flex w-full flex-col gap-5">
      {/* meta row */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
          style={{
            borderColor: `${lang.color}55`,
            background: `${lang.color}1a`,
            color: lang.color,
          }}
        >
          <span className="font-mono">{lang.monogram}</span>
          {lang.name}
        </span>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-muted">
          {TYPE_LABEL[question.type]}
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            {DIFF_LABEL[question.difficulty]}
          </span>
          <span className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((d) => (
              <span
                key={d}
                className="h-1.5 w-3 rounded-full"
                style={{
                  background:
                    d <= question.difficulty ? lang.color : "rgba(255,255,255,0.12)",
                }}
              />
            ))}
          </span>
        </span>
      </div>

      {/* prompt */}
      <h2 className="text-balance text-xl font-semibold leading-snug text-ink sm:text-2xl">
        {question.prompt}
      </h2>

      {/* code */}
      {question.code && question.code.trim() && (
        <CodeBlock code={question.code} language={lang.hljs} label={lang.name} />
      )}

      {/* options */}
      <div
        className={
          isTF || twoCol
            ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
            : "grid grid-cols-1 gap-3"
        }
      >
        {question.options.map((opt, i) => (
          <AnswerOption
            key={i}
            index={i}
            text={opt}
            mono={mono}
            revealed={revealed}
            isAnswer={i === question.answer}
            isSelected={i === selected}
            onPick={onAnswer}
          />
        ))}
      </div>

      {/* explanation */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div
              className={`rounded-2xl border p-4 ${
                selected === question.answer
                  ? "border-emerald/40 bg-emerald/10"
                  : "border-violet/40 bg-violet/10"
              }`}
            >
              <div className="mb-1 flex items-center gap-2 text-sm font-bold">
                {selected === question.answer ? (
                  <span className="text-emerald">✓ Correct!</span>
                ) : selected === -1 || selected === null ? (
                  <span className="text-amber">⏱ Time&apos;s up!</span>
                ) : (
                  <span className="text-rose">✕ Not quite</span>
                )}
              </div>
              {selected !== question.answer && (
                <p className="mb-1.5 text-sm">
                  <span className="text-muted">Correct answer: </span>
                  <span className="font-semibold text-emerald">
                    {question.options[question.answer]}
                  </span>
                </p>
              )}
              <p className="text-sm leading-relaxed text-ink/85">
                {question.explanation}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default memo(QuestionCard);
