// 移植自 server/src/services/game/starEnergy.ts —— 仅移植有调用方的部分
// (firstDiscovery / dailyLearnReward / achievementReward / grantEnergy)。
// practiceReward / streakReward / dailyQuestReward / allQuestsCompletedReward / buyItem /
// getTodayActivitySummary 在原后端无任何路由调用,未移植。
import type { DailyActivityRow, SaveV1 } from "../storage/save-schema";
import { localDateKey } from "../storage/save-store";
import { DAILY_LIMITS, ENERGY_REWARDS } from "./game/constants";
import { computeHeroLevel } from "./game/hero";

export interface EarnResult {
  earned: number;
  forestXP: number;
  forestLeveledUp: boolean;
  newForestLevel: number;
}

/**
 * 获取或创建「今日 × 某音标」的活动记录。
 * 额外:创建新一天的记录时顺手清掉往日记录(原表只在「今日」维度被读取,不清的话会无限增长)。
 */
export function getOrCreateDailyActivity(save: SaveV1, phonemeId: number, now: Date = new Date()): DailyActivityRow {
  const date = localDateKey(now);
  let activity = save.dailyActivities.find((a) => a.date === date && a.phonemeId === phonemeId);
  if (!activity) {
    save.dailyActivities = save.dailyActivities.filter((a) => a.date === date);
    activity = { date, phonemeId, learnCount: 0, practiceCount: 0, rewardEnergy: 0 };
    save.dailyActivities.push(activity);
  }
  return activity;
}

/** 发放星星能量 + 勇者经验。 */
export function grantEnergy(save: SaveV1, amount: number): EarnResult {
  const hero = save.hero;
  const newStar = hero.starEnergy + amount;
  const newXP = hero.forestXP + amount;
  const newLevel = computeHeroLevel(newXP);
  const leveledUp = newLevel > hero.forestLevel;
  hero.starEnergy = newStar;
  hero.forestXP = newXP;
  hero.forestLevel = newLevel;
  return { earned: amount, forestXP: newXP, forestLeveledUp: leveledUp, newForestLevel: newLevel };
}

/** 首次发现 —— 仅当该音标 learnCount 恰为 1(刚被学习记录首次置位)时发放。 */
export function firstDiscovery(save: SaveV1, phonemeId: number): EarnResult | null {
  const up = save.userPhonemes.find((u) => u.phonemeId === phonemeId);
  if (!up || up.learnCount > 1) return null;
  return grantEnergy(save, ENERGY_REWARDS.FIRST_DISCOVERY);
}

/** 每日学习奖励 —— 每个音标每天一次。 */
export function dailyLearnReward(save: SaveV1, phonemeId: number, now: Date = new Date()): EarnResult | null {
  const activity = getOrCreateDailyActivity(save, phonemeId, now);
  if (activity.learnCount >= DAILY_LIMITS.PHONEME_LEARN_PER_DAY) return null;
  activity.learnCount += 1;
  activity.rewardEnergy += ENERGY_REWARDS.DAILY_LEARN;
  return grantEnergy(save, ENERGY_REWARDS.DAILY_LEARN);
}

export function achievementReward(save: SaveV1, rewardAmount: number): EarnResult {
  return grantEnergy(save, rewardAmount);
}
