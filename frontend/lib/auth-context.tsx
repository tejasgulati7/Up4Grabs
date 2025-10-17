import React from "react";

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
