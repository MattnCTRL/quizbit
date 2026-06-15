"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export default function AccountButton({
  loggedIn,
  username,
  onSignIn,
  onSignOut,
  onLeaderboard,
  onSetUsername,
}: {
  loggedIn: boolean;
  username: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onLeaderboard: () => void;
  onSetUsername: () => void;
}) {
  const [open, setOpen] = useState(false);

  if (!loggedIn) {
    return (
      <button
        onClick={onSignIn}
        className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-white/10"
      >
        Log in
      </button>
    );
  }

  // Signed in via magic link but hasn't claimed a username yet.
  if (!username) {
    return (
      <button
        onClick={onSetUsername}
        className="rounded-xl border border-amber/50 bg-amber/15 px-3.5 py-2 text-sm font-semibold text-amber transition-colors hover:bg-amber/25"
      >
        Pick a username
      </button>
    );
  }

  const initial = username.charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 transition-colors hover:bg-white/10"
      >
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-violet to-cyan text-sm font-bold text-[#0a0a14]">
          {initial}
        </span>
        <span className="max-w-[8rem] truncate text-sm font-semibold text-ink">
          {username}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="glass-strong absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-2xl p-1"
            >
              <MenuItem
                onClick={() => {
                  setOpen(false);
                  onLeaderboard();
                }}
              >
                🏆 Leaderboard
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
              >
                ↩ Sign out
              </MenuItem>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-white/10"
    >
      {children}
    </button>
  );
}
