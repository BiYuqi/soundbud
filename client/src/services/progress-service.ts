// 移植自 server/src/services/progress.ts(LearningProgress 读写)。
import type { ProgressItem, ProgressResponse } from "../types/api";
import type { LearningProgressRow, SaveV1 } from "../storage/save-schema";
import { PHONEMES, findPhoneme } from "./catalog";

export function getAllProgress(save: SaveV1): ProgressResponse {
  const progress = [...save.learningProgress].sort((a, b) => a.phonemeId - b.phonemeId);
  const completed = progress.filter((p) => p.status === "completed").length;
  const learning = progress.filter((p) => p.status === "learning").length;
  const totalPhonemes = PHONEMES.length;
  const notStarted = totalPhonemes - progress.length;

  return {
    progress: progress.map((p) => ({
      phonemeId: p.phonemeId,
      symbol: findPhoneme(p.phonemeId)?.symbol ?? "",
      status: p.status,
      mastery: p.mastery,
      updatedAt: p.updatedAt,
    })),
    summary: {
      total: totalPhonemes,
      completed,
      learning,
      notStarted: notStarted > 0 ? notStarted : 0,
    },
  };
}

export function getPhonemeProgress(save: SaveV1, phonemeId: number): ProgressItem | null {
  const row = save.learningProgress.find((p) => p.phonemeId === phonemeId);
  if (!row) return null;
  return {
    phonemeId: row.phonemeId,
    symbol: findPhoneme(phonemeId)?.symbol ?? "",
    status: row.status,
    mastery: row.mastery,
    updatedAt: row.updatedAt,
  };
}

/** upsert;无论 data 是否为空都刷新 updatedAt(对应 Prisma @updatedAt)。 */
export function upsertProgress(
  save: SaveV1,
  phonemeId: number,
  data: { status?: string; mastery?: number },
  now: Date = new Date(),
): LearningProgressRow {
  let row = save.learningProgress.find((p) => p.phonemeId === phonemeId);
  if (!row) {
    row = {
      phonemeId,
      status: data.status ?? "learning",
      mastery: data.mastery ?? 0,
      updatedAt: now.toISOString(),
    };
    save.learningProgress.push(row);
    return row;
  }
  if (data.status !== undefined) row.status = data.status;
  if (data.mastery !== undefined) row.mastery = data.mastery;
  row.updatedAt = now.toISOString();
  return row;
}
