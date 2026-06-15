import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

const OWNER_EMAIL = "wasoboy23@gmail.com";

type AuthCtx = {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadRole = async (currentUser: User | null) => {
      if (!currentUser || currentUser.email?.toLowerCase() !== OWNER_EMAIL) {
        if (active) setIsAdmin(false);
        return;
      }

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", currentUser.id);

      if (active) {
        setIsAdmin(!error && !!data?.some(role => role.role === "admin"));
      }
    };

    const syncSession = async (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      await loadRole(nextSession?.user ?? null);
      if (active) setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => syncSession(data.session));

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setLoading(true);
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setTimeout(() => {
        syncSession(nextSession);
      }, 0);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return <Ctx.Provider value={{ user, session, isAdmin, loading, signOut }}>{children}</Ctx.Provider>;
}

export const useAuth = () => {
  const context = useContext(Ctx);
  if (!context) throw new Error("useAuth requires AuthProvider");
  return context;
};
