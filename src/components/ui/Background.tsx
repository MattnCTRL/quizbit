"use client";

const BLOBS = [
  { c: "rgba(124,58,237,0.45)", top: "-8%", left: "-6%", size: 520, delay: "0s" },
  { c: "rgba(34,211,238,0.32)", top: "8%", left: "68%", size: 460, delay: "-4s" },
  { c: "rgba(244,114,182,0.30)", top: "58%", left: "-4%", size: 420, delay: "-8s" },
  { c: "rgba(163,230,53,0.18)", top: "64%", left: "72%", size: 380, delay: "-12s" },
];

const GLYPHS = [
  "{ }", "</>", "( )", ";", "=>", "[ ]", "&&", "::", "##", "!=",
  "===", "||", "${}", "/* */", "()", "<=", "??", "...", "0x1F", "#!",
];

// Small, friendly code snippets that drift in the background.
const SNIPPETS: {
  text: string;
  top: string;
  left: string;
  color: string;
  size: string;
  delay: string;
  dur: string;
}[] = [
  { text: "const win = true;", top: "16%", left: "6%", color: "rgba(167,139,250,0.16)", size: "0.95rem", delay: "0s", dur: "9s" },
  { text: 'print("hello")', top: "30%", left: "78%", color: "rgba(34,211,238,0.16)", size: "0.9rem", delay: "-3s", dur: "8s" },
  { text: "for (i in xs) {}", top: "70%", left: "9%", color: "rgba(163,230,53,0.15)", size: "0.85rem", delay: "-6s", dur: "10s" },
  { text: "=> { return 🚀 }", top: "78%", left: "70%", color: "rgba(244,114,182,0.16)", size: "0.95rem", delay: "-2s", dur: "9s" },
  { text: "git commit -m ✨", top: "44%", left: "84%", color: "rgba(251,191,36,0.15)", size: "0.85rem", delay: "-7s", dur: "11s" },
  { text: "npm run dev", top: "52%", left: "3%", color: "rgba(34,211,238,0.14)", size: "0.85rem", delay: "-5s", dur: "8s" },
  { text: "fn main() {}", top: "10%", left: "44%", color: "rgba(255,112,67,0.14)", size: "0.9rem", delay: "-9s", dur: "12s" },
  { text: "SELECT * FROM ⭐", top: "88%", left: "40%", color: "rgba(72,176,208,0.14)", size: "0.8rem", delay: "-4s", dur: "10s" },
  { text: "0b1010 === 10", top: "62%", left: "50%", color: "rgba(167,139,250,0.13)", size: "0.8rem", delay: "-1s", dur: "9s" },
  { text: "while (alive) {}", top: "24%", left: "30%", color: "rgba(163,230,53,0.12)", size: "0.85rem", delay: "-8s", dur: "11s" },
  { text: "useState(0)", top: "84%", left: "84%", color: "rgba(34,211,238,0.15)", size: "0.85rem", delay: "-6s", dur: "8s" },
  { text: "async/await", top: "6%", left: "22%", color: "rgba(244,114,182,0.13)", size: "0.85rem", delay: "-10s", dur: "10s" },
];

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

      {/* floating code glyphs */}
      {GLYPHS.map((s, i) => (
        <span
          key={`g-${i}`}
          className="absolute select-none font-mono font-bold text-white/[0.055] animate-floaty"
          style={{
            top: `${(i * 11 + 5) % 94}%`,
            left: `${(i * 23 + 7) % 94}%`,
            fontSize: `${1.2 + (i % 4) * 0.7}rem`,
            animationDelay: `${-i * 1.1}s`,
            animationDuration: `${6 + (i % 5)}s`,
          }}
        >
          {s}
        </span>
      ))}

      {/* drifting code snippets */}
      {SNIPPETS.map((s, i) => (
        <span
          key={`s-${i}`}
          className="absolute select-none whitespace-nowrap font-mono font-medium animate-floaty"
          style={{
            top: s.top,
            left: s.left,
            color: s.color,
            fontSize: s.size,
            animationDelay: s.delay,
            animationDuration: s.dur,
          }}
        >
          {s.text}
        </span>
      ))}

      {/* perspective grid floor */}
      <div className="grid-floor absolute inset-x-0 bottom-0 h-1/2 opacity-60" />

      {/* vignette keeps the center readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 35%, transparent 50%, rgba(3,2,10,0.72) 100%)",
        }}
      />
    </div>
  );
}
