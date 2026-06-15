"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/lib/auth";
import { sfx } from "@/lib/sound";

type Tab = "login" | "signup";

export default function AuthModal({
  initial = "signup",
  reason,
  onClose,
  onSuccess,
}: {
  initial?: Tab;
  reason?: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { signUp, signIn } = useAuth();
  const [tab, setTab] = useState<Tab>(initial);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmMsg, setConfirmMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setConfirmMsg(null);
    setBusy(true);
    sfx.unlock();
    const res =
      tab === "signup"
        ? await signUp(email.trim(), username.trim(), password)
        : await signIn(email.trim(), password);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      sfx.play("wrong");
      return;
    }
    if (res.needsConfirm) {
      setConfirmMsg(
        "Almost there! Check your email to confirm your account, then log in to save your progress.",
      );
      setTab("login");
      return;
    }
    sfx.play("levelup");
    onSuccess();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong w-full max-w-sm rounded-3xl p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            {tab === "signup" ? "Create your player account" : "Welcome back"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>

        {reason && (
          <p className="mt-1 text-sm text-muted">{reason}</p>
        )}

        {/* tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1">
          {(["signup", "login"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                tab === t ? "bg-white/10 text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {t === "signup" ? "Sign up" : "Log in"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            autoComplete="email"
          />
          {tab === "signup" && (
            <Field
              label="Username"
              type="text"
              value={username}
              onChange={setUsername}
              placeholder="codeninja"
              autoComplete="username"
              hint="3–20 letters, numbers or _"
            />
          )}
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            autoComplete={tab === "signup" ? "new-password" : "current-password"}
            hint={tab === "signup" ? "At least 6 characters" : undefined}
          />

          {error && (
            <p className="rounded-xl border border-rose/40 bg-rose/10 px-3 py-2 text-sm text-rose">
              {error}
            </p>
          )}
          {confirmMsg && (
            <p className="rounded-xl border border-emerald/40 bg-emerald/10 px-3 py-2 text-sm text-emerald">
              {confirmMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-2xl bg-gradient-to-r from-violet via-cyan to-magenta bg-[length:200%_auto] py-3 font-semibold text-[#0a0a14] shadow-glow transition-all hover:bg-[position:100%] disabled:opacity-50"
          >
            {busy
              ? "…"
              : tab === "signup"
                ? "Create account & save progress"
                : "Log in"}
          </button>
        </form>

        <p className="mt-3 text-center text-xs text-muted/70">
          Your scores sync across devices. We only store your username and game
          results.
        </p>
      </motion.div>
    </motion.div>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  hint,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex items-baseline justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </span>
        {hint && <span className="text-[0.65rem] text-muted/70">{hint}</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-violet/60 focus:bg-white/8"
      />
    </label>
  );
}
