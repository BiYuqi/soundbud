import { readSave } from "../storage/save-store";
import { getAllPhonemes, getPhonemeById } from "../services/phoneme-service";
import type { PhonemeListItem, PhonemeDetail } from "../types/api";

export interface PhonemeFilters {
  type?: string;
  subtype?: string;
}

export async function getPhonemes(filters?: PhonemeFilters): Promise<{ phonemes: PhonemeListItem[] }> {
  return { phonemes: getAllPhonemes(readSave(), filters) };
}

export async function getPhoneme(id: number): Promise<{ phoneme: PhonemeDetail }> {
  return { phoneme: getPhonemeById(readSave(), id) };
}
