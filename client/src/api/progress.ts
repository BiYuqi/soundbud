import { api } from "./client";
import type { ProgressResponse, ProgressItem } from "../types/api";

export function getProgress(): Promise<ProgressResponse> {
  return api.get("/progress");
}

export function getPhonemeProgress(phonemeId: number): Promise<{ progress: ProgressItem }> {
  return api.get(`/progress/${phonemeId}`);
}

export function updateProgress(phonemeId: number, data: { status?: string; mastery?: number }): Promise<ProgressItem> {
  return api.put(`/progress/${phonemeId}`, data);
}
