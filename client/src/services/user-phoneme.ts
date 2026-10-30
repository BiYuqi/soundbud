// UserPhoneme 行的查找/创建小工具(原 Prisma upsert 的本地等价物)。
import type { SaveV1, UserPhonemeRow } from "../storage/save-schema";

export function findUserPhoneme(save: SaveV1, phonemeId: number): UserPhonemeRow | undefined {
  return save.userPhonemes.find((u) => u.phonemeId === phonemeId);
}

/** 新建一行(默认值同 schema.prisma:learnCount 0 / mastery 0 / masteryLevel 1 / 其余 false/0)。 */
export function createUserPhoneme(save: SaveV1, phonemeId: number, init: Partial<UserPhonemeRow> = {}): UserPhonemeRow {
  const row: UserPhonemeRow = {
    id: save.nextIds.userPhoneme++,
    phonemeId,
    learnCount: 0,
    mastery: 0,
    isCollected: false,
    battleCount: 0,
    masteryLevel: 1,
    soundBlocks: 0,
    tamed: false,
    ...init,
  };
  save.userPhonemes.push(row);
  return row;
}
