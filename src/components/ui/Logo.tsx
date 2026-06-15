"use client";

export default function Logo({
  size = "md",
  showTag = true,
}: {
  size?: "sm" | "md" | "lg";
  showTag?: boolean;
}) {
  const text =
    size === "lg"
      ? "text-5xl sm:text-7xl"
      : size === "sm"
        ? "text-2xl"
        : "text-3xl sm:text-4xl";
  const mark = size === "lg" ? 56 : size === "sm" ? 30 : 38;

  return (
    <div className="flex items-center gap-3">
      <span
        className="relative inline-grid place-items-center rounded-2xl"
        style={{
          width: mark,
          height: mark,
          background: "linear-gradient(135deg, #a78bfa, #22d3ee)",
          boxShadow: "0 0 28px -4px rgba(167,139,250,0.7)",
        }}
      >
        <svg
          width={mark * 0.62}
          height={mark * 0.62}
          viewBox="0 0 24 24"
          fill="none"
          className="drop-shadow"
        >
          <path
            d="M9 6L4 12l5 6M15 6l5 6-5 6"
            stroke="#0a0a14"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${text} text-gradient`}
        >
          QuizBit
        </span>
        {showTag && (
          <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.32em] text-muted">
            a Nublear game
          </span>
        )}
      </div>
    </div>
  );
}
