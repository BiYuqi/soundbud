import { readSave } from "../storage/save-store";
import { getStats as computeStats } from "../services/stats-service";
import type { StatsResponse } from "../types/api";

export async function getStats(): Promise<StatsResponse> {
  return computeStats(readSave());
}
