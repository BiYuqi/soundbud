import { getWords as listWords, getWordById } from "../services/word-service";
import type { WordListItem, WordDetail } from "../types/api";

export async function getWords(phonemeId?: number): Promise<{ words: WordListItem[] }> {
  return { words: listWords(phonemeId) };
}

export async function getWord(id: number): Promise<{ word: WordDetail }> {
  return { word: getWordById(id) };
}
