import { api } from "./client";
import type { AchievementsResponse } from "../types/api";

export function getAchievements(): Promise<AchievementsResponse> {
  return api.get("/achievements");
}
