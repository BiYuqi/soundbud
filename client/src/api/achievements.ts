import { readSave } from "../storage/save-store";
import { getAchievements as computeAchievements } from "../services/achievement-service";
import type { AchievementsResponse } from "../types/api";

export async function getAchievements(): Promise<AchievementsResponse> {
  return computeAchievements(readSave());
}
