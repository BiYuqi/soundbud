import { readSave, updateSave } from "../storage/save-store";
import {
  clearLearningData as clearData,
  getProfileSummary as computeSummary,
  updateProfile as applyProfile,
} from "../services/profile-service";
import type { ProfileSummaryResponse, UserResponse } from "../types/api";

export async function updateProfile(data: {
  nickname?: string;
  avatar?: string;
  autoJumpToNext?: boolean;
}): Promise<{ user: UserResponse }> {
  return { user: updateSave((save) => applyProfile(save, data)) };
}

export async function getProfileSummary(): Promise<ProfileSummaryResponse> {
  return computeSummary(readSave());
}

export async function clearLearningData(): Promise<{ ok: boolean }> {
  updateSave((save) => clearData(save));
  return { ok: true };
}
