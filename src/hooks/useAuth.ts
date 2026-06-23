import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/useAuth";

/**
 * Subscribes to Supabase auth state and keeps the store in sync.
 * On first login, lazily creates a profiles row if one doesn't exist yet.
 *
 * Wire this once near the top of the tree (App.tsx).
 */
export function useAuth() {
  const setSession = useAuthStore((s) => s.setSession);
  const setProfile = useAuthStore((s) => s.setProfile);
  const signOut = useAuthStore((s) => s.signOut);
  const user = useAuthStore((s) => s.user);

  // Listen for auth changes (login, magic-link redirect, signout, refresh).
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [setSession]);

  // Load profile, lazily creating one on first sign-in.
  useEffect(() => {
    if (!user?.id) {
      setProfile(null);
      return;
    }
    let active = true;

    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
      .then(async ({ data, error }) => {
        if (!active) return;
        if (data) {
          setProfile(data);
        } else {
          // Profile doesn't exist yet — create it lazily.
          // This replaces the database trigger (which causes auth rollback
          // issues in managed Supabase when it errors).
          const email = user.email ?? "";
          const { data: created } = await supabase
            .from("profiles")
            .insert({ id: user.id, email })
            .select("*")
            .single();
          if (created) setProfile(created);
          // If insert also fails (RLS?), just set a minimal profile
          // so the UI doesn't hang on a null profile.
          else setProfile({
            id: user.id,
            email,
            full_name: null,
            title: null,
            phone: null,
            avatar_url: null,
            role: "staff",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [user?.id, setProfile]);

  return { signOut };
}
