import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { AuthUser, LoginCredentials, SignupPayload } from "@apptypes/index";
import { AuthError, restoreSession, logIn, logOut, signUp } from "@services/authService";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /**
   * Convenience flag: user.accountStatus === "Approved".
   * Admin is always Approved. Trainer/Member require Admin sign-off.
   */
  isApproved: boolean;
  /** True while the session is being restored on first load. */
  isInitializing: boolean;
  signup: (payload: SignupPayload) => Promise<AuthUser>;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
  /** Refresh the in-memory user (e.g. after an Admin changes their own status). */
  setUser: (user: AuthUser | null) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // On mount: silently restore session via the httpOnly refresh-token cookie.
  useEffect(() => {
    restoreSession()
      .then((restored) => {
        setUser(restored);
      })
      .finally(() => {
        setIsInitializing(false);
      });
  }, []);

  const signup = useCallback(async (payload: SignupPayload) => {
    return await signUp(payload);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const loggedIn = await logIn(credentials);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    await logOut();
    setUser(null);
  }, []);

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isApproved: !!user && user.accountStatus === "Approved",
    isInitializing,
    signup,
    login,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within an AppProviders tree");
  return ctx;
}

export { AuthError };
