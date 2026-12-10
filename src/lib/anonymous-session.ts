import type { Session } from "@supabase/supabase-js";

import { supabase } from "./supabase";

// Shared so two callers at once (e.g. a dev double-mount) never create two anonymous users.
let pendingSession: Promise<Session> | null = null;

async function requestSession(): Promise<Session> {
  const { data: existing, error: readError } = await supabase.auth.getSession();
  if (readError) throw readError;
  if (existing.session) return existing.session;

  const { data, error: signInError } = await supabase.auth.signInAnonymously();
  if (signInError) throw signInError;
  if (!data.session) throw new Error("Anonymous sign-in returned no session");
  return data.session;
}

export function ensureAnonymousSession(): Promise<Session> {
  if (!pendingSession) {
    pendingSession = requestSession().catch((error: unknown) => {
      // Clear on failure so the next launch or retry can try again.
      pendingSession = null;
      throw error;
    });
  }
  return pendingSession;
}
