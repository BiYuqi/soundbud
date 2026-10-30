import { readSave } from "../storage/save-store";
import { getForest as computeForest } from "../services/forest-service";
import type { ForestResponse } from "../types/api";

export async function getForest(): Promise<ForestResponse> {
  return computeForest(readSave());
}
