"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// The whole game works without Supabase configured — accounts are optional.
// When env vars are missing, `supabase` is null and the UI hides account features.
export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: "quizbit-auth",
        },
      })
    : null;

export const accountsEnabled = supabase !== null;

// Table / view names (namespaced so Quizbit never collides with other Nublear
// tables in the shared Supabase project).
export const T = {
  profiles: "quizbit_profiles",
  runs: "quizbit_runs",
  leaderboard: "quizbit_leaderboard",
} as const;
