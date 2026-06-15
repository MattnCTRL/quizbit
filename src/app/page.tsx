"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import Background from "@/components/ui/Background";
import Logo from "@/components/ui/Logo";
import AccountButton from "@/components/ui/AccountButton";
import SettingsModal from "@/components/ui/SettingsModal";
import AuthModal from "@/components/auth/AuthModal";
import UsernameModal from "@/components/auth/UsernameModal";
import HomeScreen from "@/components/screens/HomeScreen";
import LanguageSelectScreen from "@/components/screens/LanguageSelectScreen";
import ModeSelectScreen from "@/components/screens/ModeSelectScreen";
import GameScreen from "@/components/screens/GameScreen";
import ResultsScreen from "@/components/screens/ResultsScreen";
import LeaderboardScreen from "@/components/screens/LeaderboardScreen";
import { countsByLanguage, TOTAL_QUESTIONS } from "@/lib/questions";
import {
  DEFAULT_SETTINGS,
  EMPTY_STATS,
  loadSettings,
  loadStats,
  recordRun,
  saveSettings,
  type Settings,
  type Stats,
} from "@/lib/storage";
import { sfx } from "@/lib/sound";
import { useAuth } from "@/lib/auth";
import type { GameMode, LanguageId, RunResult, Screen } from "@/lib/types";

type View = Screen | "leaderboard";

interface AuthModalState {
  initial: "login" | "signup";
  reason?: string;
  fromResults: boolean;
}

export default function Page() {
  const auth = useAuth();

  const [view, setView] = useState<View>("home");
  const [scope, setScope] = useState<LanguageId | "surprise">("surprise");
  const [mode, setMode] = useState<GameMode>("classic");
  const [runId, setRunId] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [resultMeta, setResultMeta] = useState({ isBest: false, isRankUp: false });
  const [lastRun, setLastRun] = useState<RunResult | null>(null);
  const [runSaved, setRunSaved] = useState(false);
  const [saveAfterAuth, setSaveAfterAuth] = useState(false);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authModal, setAuthModal] = useState<AuthModalState | null>(null);
  const [usernameDismissed, setUsernameDismissed] = useState(false);

  const counts = useMemo(() => countsByLanguage(), []);

  useEffect(() => {
    setStats(loadStats());
    const s = loadSettings();
    setSettings(s);
    sfx.setMuted(s.muted);
  }, []);

  // Save the just-finished run once the user account becomes available.
  useEffect(() => {
    if (auth.user && saveAfterAuth && lastRun && !runSaved) {
      void auth.saveRun(lastRun).then((ok) => {
        setRunSaved(ok);
        setSaveAfterAuth(false);
      });
    }
  }, [auth, saveAfterAuth, lastRun, runSaved]);

  // Re-show the "pick a username" prompt for each fresh sign-in.
  useEffect(() => {
    setUsernameDismissed(false);
  }, [auth.user?.id]);

  function updateSettings(next: Settings) {
    setSettings(next);
    saveSettings(next);
    sfx.setMuted(next.muted);
  }

  function startGame() {
    setRunId((id) => id + 1);
    setRunSaved(false);
    setLastRun(null);
    setView("playing");
  }

  function handleFinish(r: RunResult) {
    const { stats: ns, isBest, isRankUp } = recordRun(r);
    setStats(ns);
    setResult(r);
    setResultMeta({ isBest, isRankUp });
    setLastRun(r);
    setRunSaved(false);
    if (auth.user) {
      void auth.saveRun(r).then((ok) => setRunSaved(ok));
    }
    setView("results");
  }

  const openAuth = useCallback((s: AuthModalState) => setAuthModal(s), []);

  function onAuthSuccess() {
    const fromResults = authModal?.fromResults;
    setAuthModal(null);
    if (fromResults) setSaveAfterAuth(true);
  }

  const username = auth.profile?.username ?? null;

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
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-lg transition-colors hover:bg-white/10"
            >
              ⚙️
            </button>
            {auth.enabled && (
              <AccountButton
                loggedIn={!!auth.user}
                username={username}
                onSignIn={() =>
                  openAuth({ initial: "login", fromResults: false })
                }
                onSignOut={() => auth.signOut()}
                onLeaderboard={() => setView("leaderboard")}
                onSetUsername={() => setUsernameDismissed(false)}
              />
            )}
          </div>
        </header>
      )}

      <main className="relative">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <HomeScreen
              key="home"
              stats={stats}
              career={auth.career}
              signedIn={!!auth.user}
              totalQuestions={TOTAL_QUESTIONS}
              onStart={() => setView("language")}
              onLeaderboard={() => setView("leaderboard")}
              onSignIn={() =>
                openAuth({ initial: "signup", fromResults: false })
              }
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
              pace={settings.pace}
              muted={settings.muted}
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
              signedIn={!!auth.user}
              runSaved={runSaved}
              career={auth.career}
              onSignUpToSave={() =>
                openAuth({
                  initial: "signup",
                  reason: "Save this score and start a lifetime streak.",
                  fromResults: true,
                })
              }
              onLeaderboard={() => setView("leaderboard")}
              onPlayAgain={startGame}
              onNewGame={() => setView("language")}
              onHome={() => setView("home")}
            />
          )}

          {view === "leaderboard" && (
            <LeaderboardScreen
              key="leaderboard"
              currentUsername={username}
              onBack={() => setView("home")}
              onJoin={() =>
                openAuth({ initial: "signup", fromResults: false })
              }
            />
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {settingsOpen && (
          <SettingsModal
            settings={settings}
            onChange={updateSettings}
            onClose={() => setSettingsOpen(false)}
          />
        )}
        {authModal && (
          <AuthModal
            initial={authModal.initial}
            reason={authModal.reason}
            onClose={() => setAuthModal(null)}
            onSuccess={onAuthSuccess}
          />
        )}
        {auth.needsUsername && !usernameDismissed && (
          <UsernameModal
            onClose={() => setUsernameDismissed(true)}
            onClaimed={() => setUsernameDismissed(true)}
          />
        )}
      </AnimatePresence>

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
