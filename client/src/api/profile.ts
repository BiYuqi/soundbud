import { api } from "./client";
import type { UserResponse } from "../types/api";

export function updateProfile(data: {
  nickname?: string;
  avatar?: string;
}): Promise<{ user: UserResponse }> {
  return api.put("/profile", data);
}

export function clearLearningData(): Promise<{ ok: boolean }> {
  return api.delete("/profile/data");
}
