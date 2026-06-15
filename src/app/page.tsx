"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import Background from "@/components/ui/Background";
import Logo from "@/components/ui/Logo";
import HomeScreen from "@/components/screens/HomeScreen";
import LanguageSelectScreen from "@/components/screens/LanguageSelectScreen";
import ModeSelectScreen from "@/components/screens/ModeSelectScreen";
import GameScreen from "@/components/screens/GameScreen";
import ResultsScreen from "@/components/screens/ResultsScreen";
import { countsByLanguage, TOTAL_QUESTIONS } from "@/lib/questions";
import {
  EMPTY_STATS,
  loadSettings,
  loadStats,
  recordRun,
  saveSettings,
  type Stats,
} from "@/lib/storage";
import { sfx } from "@/lib/sound";
import type { GameMode, LanguageId, RunResult, Screen } from "@/lib/types";

export default function Page() {
  const [view, setView] = useState<Screen>("home");
  const [scope, setScope] = useState<LanguageId | "surprise">("surprise");
  const [mode, setMode] = useState<GameMode>("classic");
  const [runId, setRunId] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [resultMeta, setResultMeta] = useState({
    isBest: false,
    isRankUp: false,
  });
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [muted, setMuted] = useState(false);

  const counts = useMemo(() => countsByLanguage(), []);

  useEffect(() => {
    setStats(loadStats());
    const s = loadSettings();
    setMuted(s.muted);
    sfx.setMuted(s.muted);
  }, []);

  function toggleMute() {
    setMuted((m) => {
      const next = !m;
      sfx.setMuted(next);
      saveSettings({ muted: next });
      if (!next) {
        sfx.unlock();
        sfx.play("click");
      }
      return next;
    });
  }

  function startGame() {
    setRunId((id) => id + 1);
    setView("playing");
  }

  function handleFinish(r: RunResult) {
    const { stats: ns, isBest, isRankUp } = recordRun(r);
    setStats(ns);
    setResult(r);
    setResultMeta({ isBest, isRankUp });
    setView("results");
  }

  return (
    <>
      <Background />

      {view !== "playing" && (
        <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4">
          {view === "home" ? (
            <span />
          ) : (
            <button onClick={() => setView("home")} aria-label="Home">
              <Logo size="sm" showTag={false} />
            </button>
          )}
          <button
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-lg transition-colors hover:bg-white/10"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </header>
      )}

      <main className="relative">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <HomeScreen
              key="home"
              stats={stats}
              totalQuestions={TOTAL_QUESTIONS}
              onStart={() => setView("language")}
            />
          )}

          {view === "language" && (
            <LanguageSelectScreen
              key="language"
              counts={counts}
              total={TOTAL_QUESTIONS}
              onPick={(s) => {
                setScope(s);
                setView("mode");
              }}
              onBack={() => setView("home")}
            />
          )}

          {view === "mode" && (
            <ModeSelectScreen
              key="mode"
              scope={scope}
              stats={stats}
              onPick={(m) => {
                setMode(m);
                startGame();
              }}
              onBack={() => setView("language")}
            />
          )}

          {view === "playing" && (
            <GameScreen
              key={`game-${runId}`}
              scope={scope}
              mode={mode}
              muted={muted}
              onFinish={handleFinish}
              onQuit={() => setView("home")}
            />
          )}

          {view === "results" && result && (
            <ResultsScreen
              key="results"
              result={result}
              isBest={resultMeta.isBest}
              isRankUp={resultMeta.isRankUp}
              onPlayAgain={startGame}
              onNewGame={() => setView("language")}
              onHome={() => setView("home")}
            />
          )}
        </AnimatePresence>
      </main>

      {view === "home" && (
        <footer className="mx-auto mt-2 w-full max-w-4xl px-5 pb-8 text-center text-xs text-muted/70">
          Built by{" "}
          <a
            href="https://nublear.com"
            className="font-semibold text-muted transition-colors hover:text-ink"
          >
            Nublear
          </a>{" "}
          · Keep your skills sharp.
        </footer>
      )}
    </>
  );
}
