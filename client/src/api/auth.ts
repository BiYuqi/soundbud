import { api } from "./client";
import type { AuthResponse } from "../types/api";

export interface AuthParams {
  username: string;
  password: string;
  nickname?: string;
}

export function login(params: AuthParams): Promise<AuthResponse> {
  return api.post<AuthResponse>("/auth/login", params);
}

export function register(params: AuthParams): Promise<AuthResponse> {
  return api.post<AuthResponse>("/auth/register", params);
}
