"use client";

const BLOBS = [
  { c: "rgba(124,58,237,0.45)", top: "-8%", left: "-6%", size: 520, delay: "0s" },
  { c: "rgba(34,211,238,0.32)", top: "8%", left: "68%", size: 460, delay: "-4s" },
  { c: "rgba(244,114,182,0.30)", top: "58%", left: "-4%", size: 420, delay: "-8s" },
  { c: "rgba(163,230,53,0.18)", top: "64%", left: "72%", size: 380, delay: "-12s" },
];

const SYMBOLS = ["{ }", "</>", "( )", ";", "=>", "[ ]", "&&", "::", "##", "0x1F"];

export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((b, i) => (
        <div
          key={i}
          className="absolute rounded-full blur-3xl animate-aurora"
          style={{
            top: b.top,
            left: b.left,
            width: b.size,
            height: b.size,
            background: b.c,
            animationDelay: b.delay,
          }}
        />
      ))}

      {/* faint floating code glyphs */}
      {SYMBOLS.map((s, i) => (
        <span
          key={s}
          className="absolute select-none font-mono text-2xl font-bold text-white/5 animate-floaty sm:text-4xl"
          style={{
            top: `${(i * 9 + 8) % 92}%`,
            left: `${(i * 17 + 6) % 92}%`,
            animationDelay: `${-i * 1.3}s`,
            animationDuration: `${6 + (i % 5)}s`,
          }}
        >
          {s}
        </span>
      ))}

      {/* perspective grid floor */}
      <div className="grid-floor absolute inset-x-0 bottom-0 h-1/2 opacity-60" />

      {/* vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 30%, transparent 55%, rgba(3,2,10,0.65) 100%)",
        }}
      />
    </div>
  );
}
