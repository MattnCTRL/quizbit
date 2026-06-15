import type { LanguageId } from "./types";

export interface LanguageMeta {
  id: LanguageId;
  name: string;
  /** Short monogram rendered in tiles, e.g. "JS". */
  monogram: string;
  glyph: string;
  /** Primary accent color (hex). */
  color: string;
  /** Two-stop gradient used for tiles and accents. */
  gradient: [string, string];
  /** highlight.js language id used for code rendering. */
  hljs: string;
  blurb: string;
}

export const LANGUAGES: LanguageMeta[] = [
  {
    id: "javascript",
    name: "JavaScript",
    monogram: "JS",
    glyph: "⚡",
    color: "#F7DF1E",
    gradient: ["#F7DF1E", "#E6A700"],
    hljs: "javascript",
    blurb: "The language of the web.",
  },
  {
    id: "typescript",
    name: "TypeScript",
    monogram: "TS",
    glyph: "🛡️",
    color: "#3178C6",
    gradient: ["#3aa0ff", "#2563eb"],
    hljs: "typescript",
    blurb: "JavaScript with types.",
  },
  {
    id: "python",
    name: "Python",
    monogram: "Py",
    glyph: "🐍",
    color: "#FFD43B",
    gradient: ["#4B8BBE", "#FFD43B"],
    hljs: "python",
    blurb: "Readable, batteries included.",
  },
  {
    id: "java",
    name: "Java",
    monogram: "Jv",
    glyph: "☕",
    color: "#F89820",
    gradient: ["#f89820", "#e1342b"],
    hljs: "java",
    blurb: "Write once, run anywhere.",
  },
  {
    id: "cpp",
    name: "C++",
    monogram: "C++",
    glyph: "⚙️",
    color: "#00599C",
    gradient: ["#4f9bd6", "#00599C"],
    hljs: "cpp",
    blurb: "Power and control.",
  },
  {
    id: "csharp",
    name: "C#",
    monogram: "C#",
    glyph: "🎯",
    color: "#9B6BFF",
    gradient: ["#a779ff", "#512BD4"],
    hljs: "csharp",
    blurb: "Modern, versatile, .NET.",
  },
  {
    id: "go",
    name: "Go",
    monogram: "Go",
    glyph: "🐹",
    color: "#00ADD8",
    gradient: ["#46e0ff", "#00ADD8"],
    hljs: "go",
    blurb: "Simple, fast, concurrent.",
  },
  {
    id: "rust",
    name: "Rust",
    monogram: "Rs",
    glyph: "🦀",
    color: "#FF7043",
    gradient: ["#ff8a65", "#CE422B"],
    hljs: "rust",
    blurb: "Fearless concurrency.",
  },
  {
    id: "ruby",
    name: "Ruby",
    monogram: "Rb",
    glyph: "💎",
    color: "#E0455A",
    gradient: ["#ff6b81", "#CC342D"],
    hljs: "ruby",
    blurb: "Optimized for happiness.",
  },
  {
    id: "php",
    name: "PHP",
    monogram: "php",
    glyph: "🐘",
    color: "#8892BF",
    gradient: ["#9b8cff", "#777BB4"],
    hljs: "php",
    blurb: "Powers the web's backend.",
  },
  {
    id: "swift",
    name: "Swift",
    monogram: "Sw",
    glyph: "🕊️",
    color: "#FA7343",
    gradient: ["#ff9a5a", "#F05138"],
    hljs: "swift",
    blurb: "Fast and safe by Apple.",
  },
  {
    id: "kotlin",
    name: "Kotlin",
    monogram: "Kt",
    glyph: "🟣",
    color: "#A97BFF",
    gradient: ["#c082ff", "#7F52FF"],
    hljs: "kotlin",
    blurb: "Concise, modern JVM.",
  },
  {
    id: "sql",
    name: "SQL",
    monogram: "SQL",
    glyph: "🗄️",
    color: "#48b0d0",
    gradient: ["#5ec8e8", "#2f6f8f"],
    hljs: "sql",
    blurb: "Query your data.",
  },
  {
    id: "html-css",
    name: "HTML & CSS",
    monogram: "{}",
    glyph: "🎨",
    color: "#E34F26",
    gradient: ["#e44d26", "#2965f1"],
    hljs: "xml",
    blurb: "Structure and style.",
  },
  {
    id: "bash",
    name: "Bash",
    monogram: "$_",
    glyph: "💻",
    color: "#5fd35f",
    gradient: ["#7CED7C", "#3a9d3a"],
    hljs: "bash",
    blurb: "Command the shell.",
  },
  {
    id: "general",
    name: "CS Fundamentals",
    monogram: "CS",
    glyph: "🧠",
    color: "#B794F6",
    gradient: ["#c4a3ff", "#7c5cff"],
    hljs: "plaintext",
    blurb: "Algorithms, theory & more.",
  },
];

export const LANGUAGE_MAP: Record<LanguageId, LanguageMeta> = LANGUAGES.reduce(
  (acc, l) => {
    acc[l.id] = l;
    return acc;
  },
  {} as Record<LanguageId, LanguageMeta>,
);

export function getLanguage(id: LanguageId): LanguageMeta {
  return LANGUAGE_MAP[id] ?? LANGUAGE_MAP.general;
}
