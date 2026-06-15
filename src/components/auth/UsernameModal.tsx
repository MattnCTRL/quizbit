"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/lib/auth";
import { sfx } from "@/lib/sound";

export default function UsernameModal({
  onClose,
  onClaimed,
}: {
  onClose: () => void;
  onClaimed?: () => void;
}) {
  const { claimUsername } = useAuth();
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    const res = await claimUsername(username.trim());
    setBusy(false);
    if (res.error) {
      setError(res.error);
      sfx.play("wrong");
      return;
    }
    sfx.play("levelup");
    onClaimed?.();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        className="glass-strong w-full max-w-sm rounded-3xl p-6 text-center"
      >
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet to-cyan text-2xl">
          🏷️
        </div>
        <h2 className="font-display text-xl font-bold">Pick your handle</h2>
        <p className="mt-1 text-sm text-muted">
          You&apos;re signed in! Choose a username for the leaderboard.
        </p>

        <form onSubmit={submit} className="mt-5 flex flex-col gap-3 text-left">
          <label className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Username
              </span>
              <span className="text-[0.65rem] text-muted/70">
                3-20 letters, numbers or _
              </span>
            </span>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="codeninja"
              autoComplete="username"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-violet/60 focus:bg-white/8"
            />
          </label>

          {error && (
            <p className="rounded-xl border border-rose/40 bg-rose/10 px-3 py-2 text-sm text-rose">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-2xl bg-gradient-to-r from-violet via-cyan to-magenta bg-[length:200%_auto] py-3 font-semibold text-[#0a0a14] shadow-glow transition-all hover:bg-[position:100%] disabled:opacity-50"
          >
            {busy ? "…" : "Claim it"}
          </button>
        </form>

        <button
          onClick={onClose}
          className="mt-3 text-xs text-muted/70 transition-colors hover:text-ink"
        >
          Skip for now
        </button>
      </motion.div>
    </motion.div>
  );
}
