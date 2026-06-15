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
  signUp: (email: string, username: string, password: string) => Promise<SignResult>;
  signIn: (email: string, password: string) => Promise<SignResult>;
  signOut: () => Promise<void>;
  saveRun: (r: RunResult) => Promise<boolean>;
  checkUsername: (name: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Wrong email or password.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "That email already has an account — try logging in.";
  if (m.includes("rate limit")) return "Too many attempts. Give it a minute.";
  if (m.includes("password")) return "Password must be at least 6 characters.";
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [career, setCareer] = useState<CareerStats | null>(null);
  const [loading, setLoading] = useState(accountsEnabled);
  const profileLoadedFor = useRef<string | null>(null);

  const refreshCareer = useCallback(async (username: string) => {
    if (!supabase) return;
    const { data } = await supabase
      .from(T.leaderboard)
      .select("lifetime_score, best_score, games_played")
      .eq("username", username)
      .maybeSingle();
    if (data) {
      setCareer({
        lifetimeScore: Number(data.lifetime_score) || 0,
        bestScore: Number(data.best_score) || 0,
        gamesPlayed: Number(data.games_played) || 0,
      });
    } else {
      setCareer({ lifetimeScore: 0, bestScore: 0, gamesPlayed: 0 });
    }
  }, []);

  const ensureProfile = useCallback(
    async (u: User) => {
      if (!supabase) return;
      // Lock immediately so concurrent calls (getSession + onAuthStateChange)
      // don't both try to insert the same profile and 409 against each other.
      if (profileLoadedFor.current === u.id) return;
      profileLoadedFor.current = u.id;

      const { data: existing } = await supabase
        .from(T.profiles)
        .select("id, username")
        .eq("id", u.id)
        .maybeSingle();

      let prof = (existing as Profile | null) ?? null;
      if (!prof) {
        const desired =
          (u.user_metadata?.quizbit_username as string | undefined) ||
          `player_${u.id.slice(0, 6)}`;
        let username = desired;
        // Up to 3 attempts in case the chosen name was just taken.
        for (let attempt = 0; attempt < 3 && !prof; attempt++) {
          const { data: inserted, error } = await supabase
            .from(T.profiles)
            .insert({ id: u.id, username })
            .select("id, username")
            .maybeSingle();
          if (!error && inserted) {
            prof = inserted as Profile;
            break;
          }
          // A conflict might be our own row (already created elsewhere) — re-read it.
          const { data: byId } = await supabase
            .from(T.profiles)
            .select("id, username")
            .eq("id", u.id)
            .maybeSingle();
          if (byId) {
            prof = byId as Profile;
            break;
          }
          if (error && /duplicate|unique/i.test(error.message)) {
            username = `${desired}_${Math.floor(Math.random() * 900 + 100)}`;
          } else {
            break;
          }
        }
      }

      if (!prof) profileLoadedFor.current = null; // let a later attempt retry
      setProfile(prof);
      if (prof) await refreshCareer(prof.username);
    },
    [refreshCareer],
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
    if (error) return true; // don't block signup if the check fails
    return Boolean(data);
  }, []);

  const signUp = useCallback(
    async (email: string, username: string, password: string): Promise<SignResult> => {
      if (!supabase) return { error: "Accounts are not available right now." };
      if (!USERNAME_RE.test(username))
        return { error: "Username: 3–20 letters, numbers or underscores." };
      if (password.length < 6)
        return { error: "Password must be at least 6 characters." };

      const available = await checkUsername(username);
      if (!available) return { error: "That username is taken — pick another." };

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
