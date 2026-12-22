import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ApiError, getCurrentAccount, signIn as signInRequest, signOut as signOutRequest, signUp as signUpRequest } from "../services/Api";
import { AuthContext } from "./context";
import type { AuthStatus } from "./context";
import type { UserAccount } from "../types/index";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refreshAccount = useCallback(async () => {
    setStatus("loading");
    try {
      const currentUser = await getCurrentAccount();
      setUser(currentUser);
      setStatus("authenticated");
    } catch (error) {
      setUser(null);
      setStatus(error instanceof ApiError && error.status === 401 ? "unauthenticated" : "unavailable");
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentAccount()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setStatus("authenticated");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setUser(null);
        setStatus(error instanceof ApiError && error.status === 401 ? "unauthenticated" : "unavailable");
      });

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const response = await signInRequest(email, password);
    setUser(response.user);
    setStatus("authenticated");
  }, []);

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    const response = await signUpRequest(fullName, email, password);
    setUser(response.user);
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    await signOutRequest();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, refreshAccount, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
