import { createContext } from "react";
import type { UserAccount } from "../types/index";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "unavailable";

export interface AuthContextValue {
  user: UserAccount | null;
  status: AuthStatus;
  refreshAccount: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
