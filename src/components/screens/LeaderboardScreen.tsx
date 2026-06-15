"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase, accountsEnabled, T } from "@/lib/supabase";
import Button from "@/components/ui/Button";

interface Row {
  username: string;
  lifetime_score: number;
  best_score: number;
  games_played: number;
}

const MEDAL = ["🥇", "🥈", "🥉"];

export default function LeaderboardScreen({
  currentUsername,
  onBack,
  onJoin,
}: {
  currentUsername: string | null;
  onBack: () => void;
  onJoin: () => void;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setError("unavailable");
      return;
    }
    supabase
      .from(T.leaderboard)
      .select("username, lifetime_score, best_score, games_played")
      .gt("games_played", 0)
      .order("lifetime_score", { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setError(error.message);
          return;
        }
        setRows((data as Row[]) ?? []);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-xl px-5 pb-20 pt-6"
    >
      <button
        onClick={onBack}
        className="mb-5 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        ← Back
      </button>

      <h2 className="font-display text-3xl font-bold sm:text-4xl">
        🏆 <span className="text-gradient">Leaderboard</span>
      </h2>
      <p className="mt-2 text-muted">Top players by lifetime score.</p>

      {!accountsEnabled || error === "unavailable" ? (
        <Empty>The leaderboard isn&apos;t available right now.</Empty>
      ) : error ? (
        <Empty>Couldn&apos;t load the leaderboard. The schema may not be set up yet.</Empty>
      ) : rows === null ? (
        <Empty>Loading…</Empty>
      ) : rows.length === 0 ? (
        <div className="mt-8 text-center">
          <Empty>No scores yet — be the first on the board!</Empty>
          {!currentUsername && (
            <div className="mt-4 flex justify-center">
              <Button onClick={onJoin}>Create an account</Button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-2">
          {rows.map((r, i) => {
            const me = currentUsername && r.username === currentUsername;
            return (
              <motion.div
                key={r.username}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.4) }}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                  me
                    ? "border-violet/60 bg-violet/15"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <span className="w-8 text-center font-display text-lg font-bold">
                  {i < 3 ? MEDAL[i] : <span className="text-muted">{i + 1}</span>}
                </span>
                <span className="flex-1 truncate font-semibold text-ink">
                  {r.username}
                  {me && (
                    <span className="ml-2 rounded-full bg-violet/30 px-2 py-0.5 text-[0.65rem] font-bold text-violet">
                      you
                    </span>
                  )}
                </span>
                <span className="text-right">
                  <span className="block font-display font-bold tabular-nums text-ink">
                    {r.lifetime_score.toLocaleString()}
                  </span>
                  <span className="block text-[0.65rem] text-muted">
                    {r.games_played} games · best {r.best_score.toLocaleString()}
                  </span>
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center text-muted">
      {children}
    </div>
  );
}
