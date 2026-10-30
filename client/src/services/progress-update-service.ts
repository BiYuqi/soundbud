// 移植自 server/src/routes/progress.ts 的 PUT /:phonemeId 内联逻辑:
// 双写 LearningProgress + UserPhoneme、发放星能量、更新每日任务、检查成就。
import type { EnhancedProgressResponse, ProgressItem } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { apiError } from "./api-error";
import { findPhoneme } from "./catalog";
import { upsertProgress } from "./progress-service";
import { createUserPhoneme, findUserPhoneme } from "./user-phoneme";
import * as starEnergy from "./star-energy-service";
import * as dailyQuest from "./daily-quest-service";
import { checkAchievements } from "./achievement-service";

export function updateProgressEnhanced(
  save: SaveV1,
  phonemeId: number,
  body: { status?: string; mastery?: number },
  now: Date = new Date(),
): EnhancedProgressResponse & ProgressItem {
  if (Number.isNaN(phonemeId)) throw apiError("VALIDATION_ERROR", "Invalid phoneme id");
  const { status, mastery } = body;
  if (mastery !== undefined && (mastery < 0 || mastery > 100)) {
    throw apiError("VALIDATION_ERROR", "mastery must be between 0 and 100");
  }
  // 原版对不存在的音标会因外键约束 500;本地版直接 404。
  const phoneme = findPhoneme(phonemeId);
  if (!phoneme) throw apiError("NOT_FOUND", "Phoneme not found");

  // 1. LearningProgress
  const lp = upsertProgress(save, phonemeId, { status, mastery }, now);

  // 2. UserPhoneme(游戏层)
  const existingUP = findUserPhoneme(save, phonemeId);
  const isFirstLearn = !existingUP || existingUP.learnCount === 0;
  let userPhoneme;
  if (existingUP) {
    existingUP.learnCount += 1;
    if (mastery !== undefined) existingUP.mastery = mastery;
    existingUP.isCollected = true;
    userPhoneme = existingUP;
  } else {
    userPhoneme = createUserPhoneme(save, phonemeId, { learnCount: 1, mastery: mastery ?? 0, isCollected: true });
  }

  // 3. 能量
  const energyResults: Array<{ source: string; earned: number }> = [];
  if (isFirstLearn) {
    const discovery = starEnergy.firstDiscovery(save, phonemeId);
    if (discovery) energyResults.push({ source: "first_discovery", earned: discovery.earned });
  }
  const dailyReward = starEnergy.dailyLearnReward(save, phonemeId, now);
  if (dailyReward) energyResults.push({ source: "daily_learn", earned: dailyReward.earned });

  // 4. 每日任务
  dailyQuest.onLearnPhoneme(save, now);
  const totalEnergy = energyResults.reduce((s, e) => s + e.earned, 0);
  if (totalEnergy > 0) dailyQuest.onCollectStar(save, now);

  // 5. 成就(先检查,再发放成就奖励)
  const ach = checkAchievements(save, now);
  if (ach.totalReward > 0) starEnergy.achievementReward(save, ach.totalReward);

  return {
    id: 0,
    userId: 1,
    phonemeId,
    symbol: phoneme.symbol,
    status: lp.status,
    mastery: lp.mastery,
    updatedAt: lp.updatedAt,
    userPhoneme: {
      learnCount: userPhoneme.learnCount,
      mastery: userPhoneme.mastery,
      isCollected: userPhoneme.isCollected,
      masteryLevel: userPhoneme.masteryLevel,
      battleCount: userPhoneme.battleCount,
    },
    energy: energyResults,
    newAchievements: ach.unlocked,
  };
}
