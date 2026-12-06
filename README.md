# QuizBit

A coding quiz arcade. Test yourself across 16 languages with multiple-choice,
predict-the-output, fill-the-blank, find-the-bug and true/false questions.
Build combos, beat the clock, and climb the ranks from **Bit Beginner** to
**Grandmaster Architect**.

Play it at [quizbit.nublear.com](https://quizbit.nublear.com).

Next.js 16 (App Router), TypeScript, Tailwind v4, Motion. The game itself runs
entirely in the browser; accounts are optional and backed by Supabase.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

No configuration is needed to play. Without Supabase variables the account
features are hidden and stats stay in `localStorage`.

## Game modes

- **Classic Run** — 12 questions, 3 lives, ramping difficulty.
- **Marathon** — endless, 3 lives, gets harder and faster.
- **Time Attack** — 90 seconds; wrong answers cost 5s.

A pace setting (Learning, Standard, Speedrun) controls the gap between
questions. After a run, a review walkthrough steps through each miss with the
wrong pick, the right answer and the explanation.

## Accounts

Optional. With `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
set, players can sign in by magic link or email and password, keep a career
score across devices and appear on the global leaderboard. Run
`supabase/migrations/20260615000000_quizbit.sql` to create the tables.

## Question bank

1,275 questions live in `src/data/`:

- `questions/seed.json` — a small fallback set (always bundled).
- `questions.generated.json` — the full bank, merged from per-language batches
  in `questions/gen/`.

### Expanding the bank

The batches in `src/data/questions/gen/` are split by language and difficulty.
After editing or adding batch files, re-merge them with:

```bash
node scripts/merge-questions.mjs
```

This validates every question (schema, exactly one correct answer, no duplicate
options), de-duplicates, and rewrites `src/data/questions.generated.json`.

## Smoke test

```bash
npm i -D playwright
node scripts/smoke.mjs   # drives the full flow in Chromium (desktop + mobile)
```

## Architecture

- `src/lib/types.ts` — the `Question` schema and run/result types.
- `src/lib/useQuizRun.ts` — the reducer-driven game engine (timers, lives,
  combos, scoring, endless queue extension).
- `src/lib/scoring.ts` / `ranks.ts` — points, combo multipliers, rank ladder.
- `src/lib/questions.ts` — loads, validates, and selects questions.
- `src/lib/pace.ts` — pacing presets.
- `src/lib/auth.tsx` / `supabase.ts` — optional accounts and leaderboard.
- `src/lib/news.ts` — the Dev Pulse feed on the home page (Hacker News API).
- `src/lib/sound.ts` — Web Audio sound effects, synthesised at runtime.
- `src/components/screens/` — Home, Language, Mode, Game, Results.
