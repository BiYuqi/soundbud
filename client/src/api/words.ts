import { api } from "./client";
import type { WordListItem, WordDetail } from "../types/api";

export function getWords(phonemeId?: number): Promise<{ words: WordListItem[] }> {
  const qs = phonemeId ? `?phonemeId=${phonemeId}` : "";
  return api.get(`/words${qs}`);
}

export function getWord(id: number): Promise<{ word: WordDetail }> {
  return api.get(`/words/${id}`);
}
