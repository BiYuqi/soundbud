// 静态种子数据(音标/音频/口型/单词/音标-单词关联)的类型化访问层。
// 数据由 client/scripts/export-seed.ts 从 server/prisma/seed.ts 导出为 client/src/data/*.json。
// 各数组保持导出时的自增 id 顺序(等价于原 SQLite 未指定 orderBy 时的 rowid 顺序)。
import phonemesJson from "../data/phonemes.json";
import audioJson from "../data/phoneme-audio.json";
import mouthShapesJson from "../data/mouth-shapes.json";
import wordsJson from "../data/words.json";
import wordPhonemesJson from "../data/word-phonemes.json";

export interface PhonemeRow {
  id: number;
  symbol: string;
  type: string;
  subtype: string;
  description: string;
  difficulty: number;
  sortOrder: number;
  tips: string | null;
  spriteName: string | null;
  spriteEmoji: string | null;
  spriteIntro: string | null;
  region: string;
  monsterSprite: string | null;
}

export interface PhonemeAudioRow {
  id: number;
  phonemeId: number;
  audioUrl: string;
  speed: string;
}

export interface MouthShapeRow {
  id: number;
  phonemeId: number;
  imageUrl: string;
  description: string;
  view: string;
}

export interface WordRow {
  id: number;
  word: string;
  meaning: string;
  phonetic: string | null;
  image: string | null;
  audio: string | null;
}

export interface WordPhonemeRow {
  id: number;
  wordId: number;
  phonemeId: number;
  position: number;
}

export const PHONEMES = phonemesJson as PhonemeRow[];
export const PHONEME_AUDIO = audioJson as PhonemeAudioRow[];
export const MOUTH_SHAPES = mouthShapesJson as MouthShapeRow[];
export const WORDS = wordsJson as WordRow[];
export const WORD_PHONEMES = wordPhonemesJson as WordPhonemeRow[];

const phonemeById = new Map(PHONEMES.map((p) => [p.id, p]));
const wordById = new Map(WORDS.map((w) => [w.id, w]));

export function findPhoneme(id: number): PhonemeRow | undefined {
  return phonemeById.get(id);
}

export function findWord(id: number): WordRow | undefined {
  return wordById.get(id);
}

/** 该音标的音频(按 id 升序;原 `take: 1` 即取第一条)。 */
export function audioOf(phonemeId: number): PhonemeAudioRow[] {
  return PHONEME_AUDIO.filter((a) => a.phonemeId === phonemeId);
}

/** 按 position 升序(同 position 保持 id 顺序,Array.sort 稳定)。 */
export function wordLinksOfWord(wordId: number): WordPhonemeRow[] {
  return WORD_PHONEMES.filter((l) => l.wordId === wordId).sort((a, b) => a.position - b.position);
}

export function wordLinksOfPhoneme(phonemeId: number): WordPhonemeRow[] {
  return WORD_PHONEMES.filter((l) => l.phonemeId === phonemeId).sort((a, b) => a.position - b.position);
}
