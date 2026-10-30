// 移植自 server/src/services/game/achievement.ts。
import type { AchievementsResponse } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { ACHIEVEMENTS } from "./game/constants";
import { findPhoneme } from "./catalog";

export interface UnlockedAchievement {
  key: string;
  name: string;
  reward: number;
}

/** 检查并解锁满足条件的成就(奖励金额由调用方决定是否发放,与原逻辑一致)。 */
export function checkAchievements(
  save: SaveV1,
  now: Date = new Date(),
): { unlocked: UnlockedAchievement[]; totalReward: number } {
  const hour = now.getHours();

  const collected = save.userPhonemes.filter((up) => up.isCollected);
  const perfectCount = save.practiceRecords.filter((r) => r.score === 100).length;
  const totalBattles = collected.reduce((sum, up) => sum + up.battleCount, 0);
  const vowelCollected = collected.filter((up) => findPhoneme(up.phonemeId)?.type === "vowel").length;
  const consonantCollected = collected.filter((up) => findPhoneme(up.phonemeId)?.type === "consonant").length;
  const totalCollected = collected.length;
  const streak = save.hero.streak;

  const unlockedKeys = new Set(save.achievements.map((a) => a.key));
  const unlocked: UnlockedAchievement[] = [];

  for (const def of ACHIEVEMENTS) {
    if (unlockedKeys.has(def.key)) continue;

    let conditionMet = false;
    switch (def.key) {
      case "first_learn":
        conditionMet = totalCollected > 0;
        break;
      case "vowel_explorer":
        conditionMet = vowelCollected >= 20;
        break;
      case "consonant_explorer":
        conditionMet = consonantCollected >= 28;
        break;
      case "all_collected":
        conditionMet = totalCollected >= 48;
        break;
      case "streak_3":
        conditionMet = streak >= 3;
        break;
      case "streak_7":
        conditionMet = streak >= 7;
        break;
      case "streak_30":
        conditionMet = streak >= 30;
        break;
      case "perfect_5":
        conditionMet = perfectCount >= 5;
        break;
      case "battle_20":
        conditionMet = totalBattles >= 20;
        break;
      case "night_owl":
        conditionMet = hour >= 21 || hour < 5;
        break;
    }

    if (conditionMet) {
      save.achievements.push({ key: def.key, unlockedAt: now.toISOString() });
      unlocked.push({ key: def.key, name: def.name, reward: def.reward });
    }
  }

  const totalReward = unlocked.reduce((sum, u) => sum + u.reward, 0);
  return { unlocked, totalReward };
}

export function getAchievements(save: SaveV1): AchievementsResponse {
  const unlocked = [...save.achievements].sort((a, b) => (a.unlockedAt < b.unlockedAt ? -1 : a.unlockedAt > b.unlockedAt ? 1 : 0));
  const unlockedKeys = new Set(unlocked.map((a) => a.key));

  return {
    achievements: ACHIEVEMENTS.map((def) => ({
      key: def.key,
      name: def.name,
      condition: def.condition,
      reward: def.reward,
      hidden: def.hidden,
      unlocked: unlockedKeys.has(def.key),
      unlockedAt: unlocked.find((u) => u.key === def.key)?.unlockedAt ?? null,
    })),
    total: ACHIEVEMENTS.length,
    unlockedCount: unlockedKeys.size,
  };
}
