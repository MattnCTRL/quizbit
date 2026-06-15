"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/lib/auth";
import { sfx } from "@/lib/sound";

type Mode = "magic" | "password";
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
  const { sendMagicLink, signUp, signIn } = useAuth();
  const [mode, setMode] = useState<Mode>("magic");
  const [tab, setTab] = useState<Tab>(initial);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  async function submitMagic(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    sfx.unlock();
    const res = await sendMagicLink(email.trim());
    setBusy(false);
    if (res.error) {
      setError(res.error);
      sfx.play("wrong");
      return;
    }
    setMagicSent(true);
    sfx.play("correct");
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setInfo(null);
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
      setInfo("Almost there! Check your email to confirm, then log in.");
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
            Sign in to save your progress
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>
        {reason && <p className="mt-1 text-sm text-muted">{reason}</p>}

        {mode === "magic" ? (
          magicSent ? (
            <div className="mt-6 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-emerald/20 text-2xl">
                📬
              </div>
              <p className="font-semibold text-ink">Check your email</p>
              <p className="mt-1 text-sm text-muted">
                We sent a magic link to{" "}
                <span className="text-ink">{email.trim()}</span>. Click it to
                sign in. No password needed.
              </p>
              <button
                onClick={() => {
                  setMagicSent(false);
                  setError(null);
                }}
                className="mt-4 text-sm text-muted transition-colors hover:text-ink"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={submitMagic} className="mt-5 flex flex-col gap-3">
              <Field
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {error && <ErrorMsg>{error}</ErrorMsg>}
              <button
                type="submit"
                disabled={busy}
                className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet via-cyan to-magenta bg-[length:200%_auto] py-3 font-semibold text-[#0a0a14] shadow-glow transition-all hover:bg-[position:100%] disabled:opacity-50"
              >
                {busy ? "…" : "✨ Email me a magic link"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("password");
                  setError(null);
                }}
                className="mt-1 text-center text-xs text-muted/80 transition-colors hover:text-ink"
              >
                Prefer a password? Use one instead
              </button>
            </form>
          )
        ) : (
          <>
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

            <form onSubmit={submitPassword} className="mt-4 flex flex-col gap-3">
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
                  hint="3-20 letters, numbers or _"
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
              {error && <ErrorMsg>{error}</ErrorMsg>}
              {info && (
                <p className="rounded-xl border border-emerald/40 bg-emerald/10 px-3 py-2 text-sm text-emerald">
                  {info}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="mt-1 rounded-2xl bg-gradient-to-r from-violet via-cyan to-magenta bg-[length:200%_auto] py-3 font-semibold text-[#0a0a14] shadow-glow transition-all hover:bg-[position:100%] disabled:opacity-50"
              >
                {busy ? "…" : tab === "signup" ? "Create account" : "Log in"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("magic");
                  setError(null);
                }}
                className="mt-1 text-center text-xs text-muted/80 transition-colors hover:text-ink"
              >
                ← Back to magic link
              </button>
            </form>
          </>
        )}

        <p className="mt-4 text-center text-xs text-muted/70">
          Your scores sync across devices. We only store your username and game
          results.
        </p>
      </motion.div>
    </motion.div>
  );
}

function ErrorMsg({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-rose/40 bg-rose/10 px-3 py-2 text-sm text-rose">
      {children}
    </p>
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
