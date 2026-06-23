import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface AuthState {
  ready: boolean; // initial session check done
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  setSession: (s: Session | null) => void;
  setProfile: (p: Profile | null) => void;
  signOut: () => void;
}

/**
 * Auth/session state. Kept tiny on purpose; Supabase persists the actual session.
 * The `profile` row is loaded separately by `useAuth` after a session appears.
 */
export const useAuthStore = create<AuthState>((set) => ({
  ready: false,
  session: null,
  user: null,
  profile: null,
  setSession: (session) =>
    set({ session, user: session?.user ?? null, ready: true }),
  setProfile: (profile) => set({ profile }),
  signOut: () => set({ session: null, user: null, profile: null, ready: true }),
}));
