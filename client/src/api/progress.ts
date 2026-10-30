import { readSave, updateSave } from "../storage/save-store";
import { getAllProgress, getPhonemeProgress as computeProgress } from "../services/progress-service";
import { updateProgressEnhanced } from "../services/progress-update-service";
import { apiError } from "../services/api-error";
import type { ProgressResponse, ProgressItem } from "../types/api";

export async function getProgress(): Promise<ProgressResponse> {
  return getAllProgress(readSave());
}

export async function getPhonemeProgress(phonemeId: number): Promise<{ progress: ProgressItem }> {
  if (Number.isNaN(phonemeId)) throw apiError("VALIDATION_ERROR", "Invalid phoneme id");
  const progress = computeProgress(readSave(), phonemeId);
  if (!progress) throw apiError("NOT_FOUND", "Progress not found for this phoneme");
  return { progress };
}

export async function updateProgress(phonemeId: number, data: { status?: string; mastery?: number }): Promise<ProgressItem> {
  return updateSave((save) => updateProgressEnhanced(save, phonemeId, data));
}
