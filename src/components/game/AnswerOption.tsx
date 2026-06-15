"use client";

import { memo } from "react";

const LETTERS = ["A", "B", "C", "D", "E"];

type Status = "idle" | "correct" | "wrong" | "dimmed";

function AnswerOption({
  index,
  text,
  mono,
  revealed,
  isAnswer,
  isSelected,
  onPick,
}: {
  index: number;
  text: string;
  mono: boolean;
  revealed: boolean;
  isAnswer: boolean;
  isSelected: boolean;
  onPick: (i: number) => void;
}) {
  let status: Status = "idle";
  if (revealed) {
    if (isAnswer) status = "correct";
    else if (isSelected) status = "wrong";
    else status = "dimmed";
  }

  const styles: Record<Status, string> = {
    idle: "border-white/10 bg-white/[0.04] hover:border-violet/60 hover:bg-white/[0.08]",
    correct: "border-emerald/70 bg-emerald/15 shadow-[0_0_30px_-6px_rgba(52,211,153,0.7)]",
    wrong: "border-rose/70 bg-rose/15 shadow-[0_0_30px_-6px_rgba(251,113,133,0.7)]",
    dimmed: "border-white/5 bg-white/[0.02] opacity-50",
  };

  const badge: Record<Status, string> = {
    idle: "bg-white/10 text-muted",
    correct: "bg-emerald text-black",
    wrong: "bg-rose text-black",
    dimmed: "bg-white/10 text-muted",
  };

  return (
    <button
      type="button"
      data-testid="answer"
      disabled={revealed}
      onClick={() => onPick(index)}
      className={`group flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 active:scale-[0.985] disabled:cursor-default sm:px-5 sm:py-4 ${styles[status]} ${!revealed ? "hover:-translate-y-0.5" : ""}`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold transition-colors ${badge[status]}`}
      >
        {status === "correct" ? "✓" : status === "wrong" ? "✕" : LETTERS[index]}
      </span>
      <span
        className={`flex-1 text-[0.98rem] leading-snug text-ink/95 ${mono ? "font-mono" : "font-medium"} ${status === "correct" ? "text-emerald" : status === "wrong" ? "text-rose" : ""}`}
        style={mono ? { whiteSpace: "pre-wrap", wordBreak: "break-word" } : undefined}
      >
        {text}
      </span>
    </button>
  );
}

export default memo(AnswerOption);
