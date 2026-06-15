// Merge all generated question batches into src/data/questions.generated.json,
// validating and de-duplicating along the way.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const genDir = join(root, "src/data/questions/gen");
const seedPath = join(root, "src/data/questions/seed.json");
const outPath = join(root, "src/data/questions.generated.json");

const VALID_TYPES = new Set([
  "multiple-choice",
  "code-output",
  "fill-blank",
  "find-bug",
  "true-false",
]);
const VALID_LANGS = new Set([
  "javascript", "typescript", "python", "java", "cpp", "csharp", "go", "rust",
  "ruby", "php", "swift", "kotlin", "sql", "html-css", "bash", "general",
]);

function valid(q) {
  if (!q || typeof q !== "object") return false;
  if (typeof q.id !== "string" || !q.id) return false;
  if (!VALID_LANGS.has(q.language)) return false;
  if (!VALID_TYPES.has(q.type)) return false;
  if (!Number.isInteger(q.difficulty) || q.difficulty < 1 || q.difficulty > 5)
    return false;
  if (typeof q.prompt !== "string" || !q.prompt.trim()) return false;
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5)
    return false;
  if (!q.options.every((o) => typeof o === "string" && o.length > 0)) return false;
  if (new Set(q.options).size !== q.options.length) return false; // no dup options
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)
    return false;
  if (typeof q.explanation !== "string" || !q.explanation.trim()) return false;
  if (q.type === "true-false" && q.options.length !== 2) return false;
  return true;
}

function clean(q) {
  const out = {
    id: q.id,
    language: q.language,
    type: q.type,
    difficulty: q.difficulty,
    prompt: q.prompt.trim(),
    options: q.options.map((o) => String(o)),
    answer: q.answer,
    explanation: q.explanation.trim(),
  };
  if (typeof q.code === "string" && q.code.trim()) out.code = q.code;
  return out;
}

const seedIds = new Set(
  JSON.parse(readFileSync(seedPath, "utf8")).map((q) => q.id),
);

const byId = new Map();
const sigs = new Set();
let dropped = 0;
let fileErrors = 0;
const files = readdirSync(genDir).filter((f) => f.endsWith(".json")).sort();

for (const f of files) {
  let arr;
  try {
    arr = JSON.parse(readFileSync(join(genDir, f), "utf8"));
  } catch {
    fileErrors++;
    continue;
  }
  if (!Array.isArray(arr)) {
    fileErrors++;
    continue;
  }
  for (const raw of arr) {
    if (!valid(raw)) {
      dropped++;
      continue;
    }
    const q = clean(raw);
    if (seedIds.has(q.id) || byId.has(q.id)) continue;
    const sig = `${q.language}::${q.prompt.trim()}::${(q.code ?? "").trim()}`;
    if (sigs.has(sig)) continue;
    byId.set(q.id, q);
    sigs.add(sig);
  }
}

const all = [...byId.values()];

// Report distribution.
const byLang = {};
const byDiff = {};
const byType = {};
for (const q of all) {
  byLang[q.language] = (byLang[q.language] ?? 0) + 1;
  byDiff[q.difficulty] = (byDiff[q.difficulty] ?? 0) + 1;
  byType[q.type] = (byType[q.type] ?? 0) + 1;
}

writeFileSync(outPath, JSON.stringify(all));

console.log(`Merged ${all.length} questions from ${files.length} files.`);
console.log(`Dropped (invalid): ${dropped} | unreadable files: ${fileErrors}`);
console.log("By language:", byLang);
console.log("By difficulty:", byDiff);
console.log("By type:", byType);
