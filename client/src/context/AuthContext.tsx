// S25:无登录、单用户。这里只剩「当前档案」Context —— 首次打开时自动建默认档案(写入 localStorage),
// 昵称/头像/自动跳转由 Settings 通过 api/profile 修改后调用 setUser 同步到内存。
// (文件名/hook 名 useAuth 沿用,避免改动 4 个页面的 import。)
import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { updateSave } from "../storage/save-store";
import { toUserResponse } from "../services/profile-service";
import type { UserResponse } from "../types/api";

interface AuthContextValue {
  user: UserResponse;
  setUser: (user: UserResponse) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // updateSave 会把默认档案落盘(存档不存在时即「首次进入自动建档」)。
  const [user, setUserState] = useState<UserResponse>(() => updateSave((save) => toUserResponse(save)));

  const setUser = useCallback((next: UserResponse) => {
    setUserState(next);
  }, []);

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}
