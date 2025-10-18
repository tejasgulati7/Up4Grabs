import React from "react";
import { supabase } from "./supabase";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
};

type AuthContextValue = {
  auth: AuthState;
  setAuth: (next: AuthState) => void;
  clearAuth: () => void;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(
  undefined
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [auth, setAuthState] = React.useState<AuthState>({
    accessToken: null,
    refreshToken: null,
  });

  const setAuth = (next: AuthState) => setAuthState(next);
  const clearAuth = () =>
    setAuthState({ accessToken: null, refreshToken: null });

  React.useEffect(() => {
    let isMounted = true;

    const hydrateFromSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) {
          // Do not throw; simply ensure cleared state
          if (!isMounted) return;
          setAuthState({ accessToken: null, refreshToken: null });
          return;
        }
        if (!isMounted) return;
        if (session) {
          setAuthState({
            accessToken: session.access_token ?? null,
            refreshToken: session.refresh_token ?? null,
          });
        } else {
          setAuthState({ accessToken: null, refreshToken: null });
        }
      } catch {
        if (!isMounted) return;
        setAuthState({ accessToken: null, refreshToken: null });
      }
    };

    void hydrateFromSession();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session) {
        setAuthState({
          accessToken: session.access_token ?? null,
          refreshToken: session.refresh_token ?? null,
        });
      } else {
        setAuthState({ accessToken: null, refreshToken: null });
      }
    });

    return () => {
      isMounted = false;
      try {
        data.subscription.unsubscribe();
      } catch {}
    };
  }, []);

  return (
    <AuthContext.Provider value={{ auth, setAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

export default AuthContext;
