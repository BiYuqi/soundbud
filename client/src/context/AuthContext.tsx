import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { login as apiLogin, register as apiRegister } from "../api/auth";
import type { AuthParams } from "../api/auth";
import type { UserResponse } from "../types/api";

interface AuthState {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (params: AuthParams) => Promise<void>;
  register: (params: AuthParams) => Promise<void>;
  logout: () => void;
  setUser: (user: UserResponse) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredAuth(): { token: string | null; user: UserResponse | null } {
  try {
    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");
    const user = userJson ? (JSON.parse(userJson) as UserResponse) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

function writeStoredAuth(token: string, user: UserResponse) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearStoredAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const stored = readStoredAuth();
    return {
      user: stored.user,
      token: stored.token,
      isAuthenticated: !!(stored.token && stored.user),
      isLoading: false,
    };
  });

  const login = useCallback(async (params: AuthParams) => {
    const res = await apiLogin(params);
    writeStoredAuth(res.token, res.user);
    setState({
      user: res.user,
      token: res.token,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const register = useCallback(async (params: AuthParams) => {
    const res = await apiRegister(params);
    writeStoredAuth(res.token, res.user);
    setState({
      user: res.user,
      token: res.token,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const setUser = useCallback((user: UserResponse) => {
    localStorage.setItem("user", JSON.stringify(user));
    setState((prev) => ({ ...prev, user }));
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}
