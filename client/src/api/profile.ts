import { api } from "./client";
import type { ProfileSummaryResponse, UserResponse } from "../types/api";

export function updateProfile(data: {
  nickname?: string;
  avatar?: string;
  autoJumpToNext?: boolean;
}): Promise<{ user: UserResponse }> {
  return api.put("/profile", data);
}

export function getProfileSummary(): Promise<ProfileSummaryResponse> {
  return api.get("/profile/summary");
}

export function clearLearningData(): Promise<{ ok: boolean }> {
  return api.delete("/profile/data");
}
