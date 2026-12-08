import type { Session, User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type UserRole = "admin" | "user";

// Daftar email resmi pengelola Basecamp yang diizinkan masuk ke Panel Admin.
// Password tetap diverifikasi sepenuhnya oleh Supabase Auth (tidak disimpan di kode).
export const ADMIN_EMAILS = ["admin@hikerent.id"] as const;

export function isAdminEmail(email: string | undefined | null): boolean {
  if (!email) {
    return false;
  }
  const normalized = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  role: UserRole;
  isAdmin: boolean;
  displayName: string;
  isLoading: boolean;
  signOut: () => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function resolveUserRole(user: User | null): UserRole {
  if (!user) {
    return "user";
  }

  const appRole = user.app_metadata?.role;
  const userRole = user.user_metadata?.role;

  if (
    (typeof appRole === "string" && appRole.toLowerCase() === "admin") ||
    (typeof userRole === "string" && userRole.toLowerCase() === "admin") ||
    isAdminEmail(user.email)
  ) {
    return "admin";
  }

  return "user";
}

function resolveDisplayName(user: User | null, role: UserRole): string {
  const fullName = user?.user_metadata?.full_name;
  if (typeof fullName === "string" && fullName.trim()) {
    return fullName.trim();
  }
  if (user?.email) {
    return user.email.split("@")[0];
  }
  return role === "admin" ? "Admin HikeRent" : "Pendaki HikeRent";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      if (!isSupabaseConfigured) {
        if (isMounted) {
          setSession(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.warn("Gagal memulihkan sesi Supabase:", error.message);
        }
        if (isMounted) {
          setSession(data.session ?? null);
        }
      } catch (err) {
        console.warn("Terjadi kesalahan saat memulihkan sesi:", err);
        if (isMounted) {
          setSession(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    hydrateSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { error: error.message };
    }
    return { error: null };
  }, []);

  const value = useMemo(() => {
    const user = session?.user ?? null;
    const role = resolveUserRole(user);
    return {
      session,
      user,
      role,
      isAdmin: role === "admin",
      displayName: resolveDisplayName(user, role),
      isLoading,
      signOut,
    };
  }, [session, isLoading, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}
