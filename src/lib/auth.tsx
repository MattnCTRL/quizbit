"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase, accountsEnabled, T } from "./supabase";
import type { RunResult } from "./types";

export interface Profile {
  id: string;
  username: string;
}

export interface CareerStats {
  lifetimeScore: number;
  bestScore: number;
  gamesPlayed: number;
}

export interface SignResult {
  error?: string;
  needsConfirm?: boolean;
}

interface AuthContextValue {
  enabled: boolean;
  loading: boolean;
  user: User | null;
  profile: Profile | null;
  career: CareerStats | null;
  /** Signed in, but hasn't picked a username yet (magic-link / passwordless). */
  needsUsername: boolean;
  sendMagicLink: (email: string) => Promise<{ error?: string; sent?: boolean }>;
  claimUsername: (username: string) => Promise<{ error?: string }>;
  signUp: (email: string, username: string, password: string) => Promise<SignResult>;
  signIn: (email: string, password: string) => Promise<SignResult>;
  signOut: () => Promise<void>;
  saveRun: (r: RunResult) => Promise<boolean>;
  checkUsername: (name: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Wrong email or password.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "That email already has an account. Try logging in.";
  if (m.includes("rate limit")) return "Too many attempts. Give it a minute.";
  if (m.includes("password")) return "Password must be at least 6 characters.";
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [career, setCareer] = useState<CareerStats | null>(null);
  const [needsUsername, setNeedsUsername] = useState(false);
  const [loading, setLoading] = useState(accountsEnabled);
  const profileLoadedFor = useRef<string | null>(null);

  const refreshCareer = useCallback(async (username: string) => {
    if (!supabase) return;
    const { data } = await supabase
      .from(T.leaderboard)
      .select("lifetime_score, best_score, games_played")
      .eq("username", username)
      .maybeSingle();
    setCareer({
      lifetimeScore: Number(data?.lifetime_score) || 0,
      bestScore: Number(data?.best_score) || 0,
      gamesPlayed: Number(data?.games_played) || 0,
    });
  }, []);

  // Insert a profile row, auto-suffixing if the chosen name was just taken.
  const createProfileRow = useCallback(
    async (id: string, username: string): Promise<Profile | null> => {
      if (!supabase) return null;
      let uname = username;
      for (let attempt = 0; attempt < 3; attempt++) {
        const { data, error } = await supabase
          .from(T.profiles)
          .insert({ id, username: uname })
          .select("id, username")
          .maybeSingle();
        if (!error && data) return data as Profile;
        const { data: byId } = await supabase
          .from(T.profiles)
          .select("id, username")
          .eq("id", id)
          .maybeSingle();
        if (byId) return byId as Profile;
        if (error && /duplicate|unique/i.test(error.message)) {
          uname = `${username}_${Math.floor(Math.random() * 900 + 100)}`;
        } else {
          return null;
        }
      }
      return null;
    },
    [],
  );

  const ensureProfile = useCallback(
    async (u: User) => {
      if (!supabase) return;
      if (profileLoadedFor.current === u.id) return;
      profileLoadedFor.current = u.id;

      const { data: existing } = await supabase
        .from(T.profiles)
        .select("id, username")
        .eq("id", u.id)
        .maybeSingle();

      if (existing) {
        setProfile(existing as Profile);
        setNeedsUsername(false);
        await refreshCareer((existing as Profile).username);
        return;
      }

      // Password sign-up supplies a username in metadata — create it now.
      const desired = (
        u.user_metadata?.quizbit_username as string | undefined
      )?.trim();
      if (desired && USERNAME_RE.test(desired)) {
        const created = await createProfileRow(u.id, desired);
        if (created) {
          setProfile(created);
          setNeedsUsername(false);
          await refreshCareer(created.username);
          return;
        }
      }

      // Magic-link / passwordless: no username yet — prompt the player to pick one.
      profileLoadedFor.current = null;
      setProfile(null);
      setNeedsUsername(true);
    },
    [createProfileRow, refreshCareer],
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const u = data.session?.user ?? null;
      setUser(u);
      setLoading(false);
      if (u) void ensureProfile(u);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        void ensureProfile(u);
      } else {
        setProfile(null);
        setCareer(null);
        setNeedsUsername(false);
        profileLoadedFor.current = null;
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [ensureProfile]);

  const checkUsername = useCallback(async (name: string): Promise<boolean> => {
    if (!supabase) return true;
    const { data, error } = await supabase.rpc("quizbit_is_username_available", {
      name,
    });
    if (error) return true; // don't block on a failed check
    return Boolean(data);
  }, []);

  const sendMagicLink = useCallback(
    async (email: string): Promise<{ error?: string; sent?: boolean }> => {
      if (!supabase) return { error: "Accounts are not available right now." };
      const e = email.trim();
      if (!EMAIL_RE.test(e)) return { error: "Enter a valid email address." };
      const redirect =
        typeof window !== "undefined" ? window.location.origin : undefined;
      const { error } = await supabase.auth.signInWithOtp({
        email: e,
        options: { emailRedirectTo: redirect, shouldCreateUser: true },
      });
      if (error) return { error: friendlyError(error.message) };
      return { sent: true };
    },
    [],
  );

  const claimUsername = useCallback(
    async (username: string): Promise<{ error?: string }> => {
      if (!supabase || !user) return { error: "You're not signed in." };
      const name = username.trim();
      if (!USERNAME_RE.test(name))
        return { error: "Username: 3-20 letters, numbers or underscores." };
      const available = await checkUsername(name);
      if (!available) return { error: "That username is taken. Pick another." };

      const { data, error } = await supabase
        .from(T.profiles)
        .insert({ id: user.id, username: name })
        .select("id, username")
        .maybeSingle();

      let prof = (data as Profile | null) ?? null;
      if (!prof) {
        const { data: byId } = await supabase
          .from(T.profiles)
          .select("id, username")
          .eq("id", user.id)
          .maybeSingle();
        prof = (byId as Profile | null) ?? null;
      }
      if (!prof) {
        if (error && /duplicate|unique/i.test(error.message))
          return { error: "That username is taken. Pick another." };
        return { error: "Could not save your username. Try again." };
      }

      profileLoadedFor.current = user.id;
      setProfile(prof);
      setNeedsUsername(false);
      await refreshCareer(prof.username);
      return {};
    },
    [user, checkUsername, refreshCareer],
  );

  const signUp = useCallback(
    async (email: string, username: string, password: string): Promise<SignResult> => {
      if (!supabase) return { error: "Accounts are not available right now." };
      if (!USERNAME_RE.test(username))
        return { error: "Username: 3-20 letters, numbers or underscores." };
      if (password.length < 6)
        return { error: "Password must be at least 6 characters." };

      const available = await checkUsername(username);
      if (!available) return { error: "That username is taken. Pick another." };

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { quizbit_username: username } },
      });
      if (error) return { error: friendlyError(error.message) };

      if (data.session?.user) {
        await ensureProfile(data.session.user);
        return {};
      }
      return { needsConfirm: true };
    },
    [checkUsername, ensureProfile],
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignResult> => {
      if (!supabase) return { error: "Accounts are not available right now." };
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) return { error: friendlyError(error.message) };
      if (data.user) await ensureProfile(data.user);
      return {};
    },
    [ensureProfile],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setCareer(null);
    setNeedsUsername(false);
    profileLoadedFor.current = null;
  }, []);

  const saveRun = useCallback(
    async (r: RunResult): Promise<boolean> => {
      if (!supabase || !user) return false;
      const { error } = await supabase.from(T.runs).insert({
        user_id: user.id,
        mode: r.mode,
        language: r.language,
        score: r.score,
        correct: r.correct,
        total: r.total,
        best_streak: r.bestStreak,
        accuracy: r.accuracy,
        duration_ms: Math.round(r.durationMs),
        rank_title: undefined,
      });
      if (error) return false;
      if (profile) await refreshCareer(profile.username);
      return true;
    },
    [user, profile, refreshCareer],
  );

  return (
    <AuthContext.Provider
      value={{
        enabled: accountsEnabled,
        loading,
        user,
        profile,
        career,
        needsUsername,
        sendMagicLink,
        claimUsername,
        signUp,
        signIn,
        signOut,
        saveRun,
        checkUsername,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
