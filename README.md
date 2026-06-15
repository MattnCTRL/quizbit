# Quizbit

A fast, fun coding quiz arcade — a **Nublear** game. Test yourself across 16
languages with multiple-choice, predict-the-output, fill-the-blank, find-the-bug
and true/false challenges. Rack up combos, beat the clock, and climb the ranks
from **Bit Beginner** to **Grandmaster Architect**.

Built with Next.js 16 (App Router) + TypeScript + Tailwind v4 + Motion. The whole
game runs client-side — no backend, no sign-up. Stats and high scores live in
`localStorage`.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (static export)
npm start        # serve the production build
```

## Game modes

- **Classic Run** — 12 questions, 3 lives, ramping difficulty.
- **Marathon** — endless, 3 lives, gets harder and faster.
- **Time Attack** — 90 seconds; wrong answers cost 5s.

## Question bank

~1,300 questions live in `src/data/`:

- `questions/seed.json` — a small fallback set (always bundled).
- `questions.generated.json` — the full verified bank, merged from per-language
  batches in `questions/gen/`.

### Regenerating / expanding the bank

The batches in `src/data/questions/gen/` are split by language and difficulty.
After editing or adding batch files, re-merge them with:

```bash
node scripts/merge-questions.mjs
```

This validates every question (schema, exactly-one-correct-answer, no duplicate
options), de-duplicates, and rewrites `src/data/questions.generated.json`.

## Verify

```bash
node scripts/smoke.mjs   # drives the full flow in Chromium (desktop + mobile)
```

## Architecture

- `src/lib/types.ts` — the `Question` schema and run/result types.
- `src/lib/useQuizRun.ts` — the reducer-driven game engine (timers, lives,
  combos, scoring, endless queue extension).
- `src/lib/scoring.ts` / `ranks.ts` — points, combo multipliers, rank ladder.
- `src/lib/questions.ts` — loads, validates, and selects questions.
- `src/lib/sound.ts` — Web Audio SFX (generated, no asset files).
- `src/components/screens/` — Home, Language, Mode, Game, Results.

## Deploy

Optimized for Vercel (`quizbit.nublear.com`). It's a static client app, so any
static host works too.
