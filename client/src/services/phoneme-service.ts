// 移植自 server/src/services/phoneme.ts + routes/phonemes.ts。
import type { PhonemeDetail, PhonemeListItem } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { MOUTH_SHAPES, PHONEMES, PHONEME_AUDIO, findPhoneme, findWord, wordLinksOfPhoneme } from "./catalog";
import { apiError } from "./api-error";

export function getAllPhonemes(save: SaveV1, filters?: { type?: string; subtype?: string }): PhonemeListItem[] {
  return PHONEMES.filter((p) => {
    if (filters?.type && p.type !== filters.type) return false;
    if (filters?.subtype && p.subtype !== filters.subtype) return false;
    return true;
  })
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => {
      const lp = save.learningProgress.find((x) => x.phonemeId === p.id);
      const audio = PHONEME_AUDIO.find((a) => a.phonemeId === p.id);
      return {
        ...p,
        audioUrl: audio?.audioUrl ?? null,
        mouthShapes: MOUTH_SHAPES.filter((m) => m.phonemeId === p.id).map((m) => ({
          imageUrl: m.imageUrl,
          videoUrl: null,
          description: m.description,
          view: m.view,
        })),
        progress: lp ? { status: lp.status, mastery: lp.mastery } : null,
      };
    });
}

export function getPhonemeById(save: SaveV1, phonemeId: number): PhonemeDetail {
  const p = Number.isNaN(phonemeId) ? undefined : findPhoneme(phonemeId);
  if (!p) throw apiError("NOT_FOUND", "Phoneme not found");

  let pronunciationTips: string[] = [];
  if (p.tips) {
    try {
      const parsed: unknown = JSON.parse(p.tips);
      pronunciationTips = Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      pronunciationTips = [];
    }
  }

  const shapes = MOUTH_SHAPES.filter((m) => m.phonemeId === p.id).map((m) => ({
    id: m.id,
    imageUrl: m.imageUrl,
    videoUrl: null,
    description: m.description,
    view: m.view,
  }));

  const words = wordLinksOfPhoneme(p.id).flatMap((wl) => {
    const w = findWord(wl.wordId);
    if (!w) return [];
    return [{ id: w.id, word: w.word, meaning: w.meaning, phonetic: w.phonetic, image: w.image, audio: w.audio, position: wl.position }];
  });

  const lp = save.learningProgress.find((x) => x.phonemeId === p.id);
  // 与原返回一致:基础字段去掉 tips,其余(sortOrder/sprite*/region/monsterSprite)保留。
  const { tips: _tips, ...rest } = p;
  void _tips;

  return {
    ...rest,
    pronunciationTips,
    audio: PHONEME_AUDIO.filter((a) => a.phonemeId === p.id).map((a) => ({
      id: a.id,
      audioUrl: a.audioUrl,
      duration: null,
      speed: a.speed,
    })),
    mouthShapes: {
      front: shapes.filter((m) => m.view === "front"),
      side: shapes.filter((m) => m.view === "side"),
    },
    words,
    progress: lp ? { status: lp.status, mastery: lp.mastery, updatedAt: lp.updatedAt } : null,
  };
}
