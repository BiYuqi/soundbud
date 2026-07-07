import prisma from "../../db.js";
import {
  ENERGY_REWARDS,
  ENERGY_COSTS,
  DAILY_LIMITS,
  computeForestLevel,
} from "./constants.js";

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// =====================
// DailyActivity helpers
// =====================

/** 获取或创建今日某音标的活动记录 */
async function getOrCreateDailyActivity(userId: number, phonemeId: number) {
  const date = todayDate();
  let activity = await prisma.dailyActivity.findUnique({
    where: { userId_date_phonemeId: { userId, date, phonemeId } },
  });
  if (!activity) {
    activity = await prisma.dailyActivity.create({
      data: { userId, date, phonemeId },
    });
  }
  return activity;
}

// =====================
// Energy earning
// =====================

interface EarnResult {
  earned: number;
  forestXP: number;
  forestLeveledUp: boolean;
  newForestLevel: number;
}

/** 发放星星能量 + 森林经验，返回本次获得详情 */
async function grantEnergy(
  userId: number,
  amount: number,
): Promise<EarnResult> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const newStar = user.starEnergy + amount;
  const newXP = user.forestXP + amount;
  const newLevel = computeForestLevel(newXP);
  const leveledUp = newLevel > user.forestLevel;

  await prisma.user.update({
    where: { id: userId },
    data: {
      starEnergy: newStar,
      forestXP: newXP,
      forestLevel: newLevel,
    },
  });

  return {
    earned: amount,
    forestXP: newXP,
    forestLeveledUp: leveledUp,
    newForestLevel: newLevel,
  };
}

// =====================
// Public API
// =====================

/** 首次发现精灵 — 每个音标仅一次 */
export async function firstDiscovery(userId: number, phonemeId: number): Promise<EarnResult | null> {
  const userPhoneme = await prisma.userPhoneme.findUnique({
    where: { userId_phonemeId: { userId, phonemeId } },
  });

  // 只有第一次设置 isCollected 时触发
  if (!userPhoneme || userPhoneme.learnCount > 1) {
    return null;
  }

  return grantEnergy(userId, ENERGY_REWARDS.FIRST_DISCOVERY);
}

/** 每日学习音标奖励 — 每个音标每天一次 */
export async function dailyLearnReward(userId: number, phonemeId: number): Promise<EarnResult | null> {
  const activity = await getOrCreateDailyActivity(userId, phonemeId);

  // 今天已经给过这个音标的学习奖励
  if (activity.learnCount >= DAILY_LIMITS.PHONEME_LEARN_PER_DAY) {
    return null;
  }

  await prisma.dailyActivity.update({
    where: { id: activity.id },
    data: {
      learnCount: { increment: 1 },
      rewardEnergy: { increment: ENERGY_REWARDS.DAILY_LEARN },
    },
  });

  return grantEnergy(userId, ENERGY_REWARDS.DAILY_LEARN);
}

/** 练习奖励 — 每天限 5 次 */
export async function practiceReward(
  userId: number,
  score: number,
): Promise<EarnResult | null> {
  // 只对 ≥60 分发放奖励
  if (score < 60) return null;

  const date = todayDate();
  const todayActivities = await prisma.dailyActivity.findMany({
    where: { userId, date },
  });

  const totalPractice = todayActivities.reduce((sum, a) => sum + a.practiceCount, 0);
  if (totalPractice >= DAILY_LIMITS.PRACTICE_REWARD_MAX) {
    return null;
  }

  const amount = score >= 80 ? ENERGY_REWARDS.PRACTICE_PERFECT : ENERGY_REWARDS.PRACTICE_GOOD;
  return grantEnergy(userId, amount);
}

/** 连续打卡奖励 */
export async function streakReward(userId: number): Promise<EarnResult | null> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const newStreak = user.streak + 1;
  const today = todayDate();

  await prisma.user.update({
    where: { id: userId },
    data: {
      streak: newStreak,
      lastActiveDate: today,
    },
  });

  return grantEnergy(userId, ENERGY_REWARDS.STREAK_DAY);
}

/** 成就奖励 */
export async function achievementReward(userId: number, rewardAmount: number): Promise<EarnResult> {
  return grantEnergy(userId, rewardAmount);
}

/** 每日任务完成奖励 */
export async function dailyQuestReward(userId: number): Promise<EarnResult> {
  return grantEnergy(userId, ENERGY_REWARDS.DAILY_QUEST);
}

/** 全部每日任务完成（宝箱） */
export async function allQuestsCompletedReward(userId: number): Promise<EarnResult> {
  return grantEnergy(userId, ENERGY_REWARDS.ALL_DAILY_QUESTS);
}

// =====================
// Energy spending
// =====================

/** 喂精灵 — 消费星星 */
export async function feedSprite(userId: number, phonemeId: number): Promise<{
  success: boolean;
  message: string;
  newBalance: number;
} | null> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  if (user.starEnergy < ENERGY_COSTS.FEED_SPRITE) {
    return { success: false, message: "星星能量不足！", newBalance: user.starEnergy };
  }

  const userPhoneme = await prisma.userPhoneme.findUnique({
    where: { userId_phonemeId: { userId, phonemeId } },
  });
  if (!userPhoneme) {
    return { success: false, message: "还没有发现这个精灵哦", newBalance: user.starEnergy };
  }
  if (userPhoneme.spriteLevel >= 3) {
    return { success: false, message: "精灵已经满级啦！", newBalance: user.starEnergy };
  }

  const newBalance = user.starEnergy - ENERGY_COSTS.FEED_SPRITE;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { starEnergy: newBalance },
    }),
    prisma.userPhoneme.update({
      where: { id: userPhoneme.id },
      data: {
        fedCount: { increment: 1 },
        spriteLevel: { increment: 1 },
      },
    }),
  ]);

  return {
    success: true,
    message: `精灵升级到 Lv.${userPhoneme.spriteLevel + 1}！`,
    newBalance,
  };
}

/** 购买商店物品 */
export async function buyItem(
  userId: number,
  itemKey: string,
): Promise<{ success: boolean; message: string; newBalance: number }> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const item = await prisma.storeItem.findUnique({ where: { key: itemKey } });

  if (!item) {
    return { success: false, message: "物品不存在", newBalance: user.starEnergy };
  }
  if (user.forestLevel < item.forestLevel) {
    return { success: false, message: `需要森林等级 Lv.${item.forestLevel}`, newBalance: user.starEnergy };
  }
  if (user.starEnergy < item.price) {
    return { success: false, message: "星星能量不足！", newBalance: user.starEnergy };
  }

  const newBalance = user.starEnergy - item.price;
  await prisma.user.update({
    where: { id: userId },
    data: { starEnergy: newBalance },
  });

  return { success: true, message: `获得 ${item.name}！`, newBalance };
}

// =====================
// Utility
// =====================

/** 获取用户今日活动汇总 */
export async function getTodayActivitySummary(userId: number) {
  const date = todayDate();
  const activities = await prisma.dailyActivity.findMany({
    where: { userId, date },
  });

  const totalLearn = activities.reduce((sum, a) => sum + a.learnCount, 0);
  const totalPractice = activities.reduce((sum, a) => sum + a.practiceCount, 0);
  const totalReward = activities.reduce((sum, a) => sum + a.rewardEnergy, 0);

  return {
    date,
    learnCount: totalLearn,
    practiceCount: totalPractice,
    rewardEnergy: totalReward,
    remainingPracticeRewards: Math.max(0, DAILY_LIMITS.PRACTICE_REWARD_MAX - totalPractice),
  };
}
