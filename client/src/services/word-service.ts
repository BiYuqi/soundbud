// 移植自 server/src/routes/words.ts(GET /api/words、GET /api/words/:id 内联逻辑)。
import type { WordDetail, WordListItem } from "../types/api";
import { WORDS, WORD_PHONEMES, audioOf, findPhoneme, findWord, wordLinksOfWord } from "./catalog";
import { apiError } from "./api-error";
import { isMvpRecipe } from "./game/recipes";

/** SQLite 默认 BINARY 排序 ≈ 按码点比较;ASCII 单词下与 `<` 一致。 */
function compareWord(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function getWords(phonemeId?: number): WordListItem[] {
  // 原逻辑:phonemeId 为 falsy(含 0/NaN)时不过滤。
  const filtered = phonemeId
    ? WORDS.filter((w) => WORD_PHONEMES.some((l) => l.wordId === w.id && l.phonemeId === phonemeId))
    : [...WORDS];
  filtered.sort((a, b) => compareWord(a.word, b.word));

  return filtered.map((w) => ({
    id: w.id,
    word: w.word,
    meaning: w.meaning,
    phonetic: w.phonetic,
    image: w.image,
    audioUrl: w.audio,
    isMvpRecipe: isMvpRecipe(w.word),
    phonemes: wordLinksOfWord(w.id).map((link) => ({
      id: link.phonemeId,
      symbol: findPhoneme(link.phonemeId)?.symbol ?? "",
      position: link.position,
    })),
  }));
}

export function getWordById(id: number): WordDetail {
  const word = Number.isNaN(id) ? undefined : findWord(id);
  if (!word) throw apiError("NOT_FOUND", "Word not found");

  const links = wordLinksOfWord(word.id);

  // 拼读拆解:每个音标对应单词中 position 处的字母
  const phonemeBreakdown = links.map((link) => ({
    letter: word.word[link.position] ?? "",
    phoneme: findPhoneme(link.phonemeId)?.symbol ?? "",
    phonemeId: link.phonemeId,
    audioUrl: audioOf(link.phonemeId)[0]?.audioUrl ?? (null as unknown as string),
  }));

  // 「最小对立对」:与本词共享任一音标的其他词,取前 10 个(按词 id 升序)
  const phonemeIds = links.map((l) => l.phonemeId);
  const relatedWords = WORDS.filter(
    (w) => w.id !== word.id && WORD_PHONEMES.some((l) => l.wordId === w.id && phonemeIds.includes(l.phonemeId)),
  ).slice(0, 10);

  const minimalPairs = relatedWords.map((rw) => {
    const commonLink = wordLinksOfWord(rw.id).find((l) => phonemeIds.includes(l.phonemeId));
    return {
      id: rw.id,
      word: rw.word,
      meaning: rw.meaning,
      phoneme: (commonLink ? findPhoneme(commonLink.phonemeId)?.symbol ?? null : null) as string,
      phonetic: rw.phonetic ?? null,
      audioUrl: (rw.audio ?? null) as string,
    };
  });

  return {
    id: word.id,
    word: word.word,
    meaning: word.meaning,
    phonetic: word.phonetic,
    image: word.image,
    audioUrl: word.audio,
    isMvpRecipe: isMvpRecipe(word.word),
    phonemeBreakdown,
    minimalPairs,
  };
}
