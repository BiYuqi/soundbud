import prisma from "../../db.js";
import { ACHIEVEMENTS, type AchievementDef } from "./constants.js";

/** 检查并解锁满足条件的成就 */
export async function checkAchievements(userId: number): Promise<{
  unlocked: Array<{ key: string; name: string; reward: number }>;
  totalReward: number;
}> {
  const now = new Date();
  const hour = now.getHours();

  // 收集当前状态
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const userPhonemes = await prisma.userPhoneme.findMany({
    where: { userId, isCollected: true },
    include: { phoneme: { select: { type: true } } },
  });
  const practiceRecords = await prisma.practiceRecord.findMany({
    where: { userId, score: 100 },
  });
  const perfectCount = practiceRecords.length;
  const totalBattles = userPhonemes.reduce((sum, up) => sum + up.battleCount, 0);

  const vowelCollected = userPhonemes.filter((up) => up.phoneme.type === "vowel").length;
  const consonantCollected = userPhonemes.filter((up) => up.phoneme.type === "consonant").length;
  const totalCollected = userPhonemes.length;

  // 已解锁的成就
  const unlockedKeys = new Set(
    (await prisma.achievement.findMany({ where: { userId } })).map((a) => a.key),
  );

  const unlocked: Array<{ key: string; name: string; reward: number }> = [];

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
        conditionMet = user.streak >= 3;
        break;
      case "streak_7":
        conditionMet = user.streak >= 7;
        break;
      case "streak_30":
        conditionMet = user.streak >= 30;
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
      await prisma.achievement.create({
        data: { userId, key: def.key },
      });
      unlocked.push({ key: def.key, name: def.name, reward: def.reward });
    }
  }

  const totalReward = unlocked.reduce((sum, u) => sum + u.reward, 0);

  return { unlocked, totalReward };
}

/** 获取用户成就列表 */
export async function getAchievements(userId: number) {
  const unlocked = await prisma.achievement.findMany({
    where: { userId },
    orderBy: { unlockedAt: "asc" },
  });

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
