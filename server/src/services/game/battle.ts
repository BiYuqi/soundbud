// =====================================================================
// 战斗结算 service（G2.4）—— 供 G5/G6 调用。
// 战斗过程态（HP/伤害）为纯前端会话态，此处只落库**结果**：
// 攻克 / 掌握度 / 经验 / 掉落材料 / 升级 / 成就。
// 防刷复用 DailyActivity（再战强化每日限领）。
// =====================================================================
import prisma from "../../db.js";
import { upsertProgress } from "../progress.js";
import * as achievement from "./achievement.js";
import {
  computeHeroLevel,
  heroMaxHp,
  heroLevelInfo,
  computeMasteryLevel,
  BATTLE_REWARDS,
  BATTLE_LIMITS,
  MASTERY_PER_WIN,
  MASTERY_MAX,
} from "./hero.js";

const MASTERY_COMPLETED_THRESHOLD = 80;

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** 解耦发放材料 + 经验（材料=starEnergy，经验=forestXP），返回新状态。 */
async function grant(
  userId: number,
  materials: number,
  xp: number,
): Promise<{ starEnergy: number; forestXP: number; forestLevel: number }> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const newStar = user.starEnergy + materials;
  const newXP = user.forestXP + xp;
  const newLevel = computeHeroLevel(newXP);
  await prisma.user.update({
    where: { id: userId },
    data: { starEnergy: newStar, forestXP: newXP, forestLevel: newLevel },
  });
  return { starEnergy: newStar, forestXP: newXP, forestLevel: newLevel };
}

/**
 * 再战强化每日限领检查（复用 DailyActivity.practiceCount 作为「训练奖励预算」）。
 * 返回是否允许发放；允许则计数 +1。
 */
async function consumeReplayBudget(userId: number, phonemeId: number): Promise<boolean> {
  const date = todayDate();
  const activities = await prisma.dailyActivity.findMany({ where: { userId, date } });
  const used = activities.reduce((sum, a) => sum + a.practiceCount, 0);
  if (used >= BATTLE_LIMITS.REPLAY_REWARD_MAX_PER_DAY) return false;

  const existing = activities.find((a) => a.phonemeId === phonemeId);
  if (existing) {
    await prisma.dailyActivity.update({
      where: { id: existing.id },
      data: { practiceCount: { increment: 1 } },
    });
  } else {
    await prisma.dailyActivity.create({
      data: { userId, date, phonemeId, practiceCount: 1 },
    });
  }
  return true;
}

export interface BattleInput {
  phonemeId: number;
  won: boolean;
  correctCount: number;
  totalQuestions: number;
  maxCombo?: number;
}

export interface BattleResult {
  won: boolean;
  score: number;
  firstConquer: boolean;
  isReplay: boolean;
  rewardCapped: boolean; // 再战强化已达每日上限，未发放奖励
  mastery: number;
  masteryLevel: number;
  battleCount: number;
  materialsEarned: number;
  xpEarned: number;
  starEnergy: number; // 材料余额
  hero: {
    level: number;
    leveledUp: boolean;
    maxHp: number;
    xp: number;
    xpIntoLevel: number;
    xpToNextLevel: number | null;
  };
  newAchievements: Array<{ key: string; name: string; reward: number }>;
}

/** 战斗结算。phoneme 不存在返回 null（路由 → 404）。 */
export async function settleBattle(
  userId: number,
  input: BattleInput,
): Promise<BattleResult | null> {
  const phoneme = await prisma.phoneme.findUnique({ where: { id: input.phonemeId } });
  if (!phoneme) return null;

  const total = Math.max(0, input.totalQuestions);
  const correct = Math.max(0, Math.min(input.correctCount, total));
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  const perfect = total > 0 && correct === total;

  const before = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const beforeLevel = before.forestLevel;

  const existingUP = await prisma.userPhoneme.findUnique({
    where: { userId_phonemeId: { userId, phonemeId: input.phonemeId } },
  });
  const alreadyConquered = existingUP?.isCollected ?? false;
  const firstConquer = input.won && !alreadyConquered;
  const isReplay = input.won && alreadyConquered;

  // 1. 落库战斗记录（复用 PracticeRecord）
  await prisma.practiceRecord.create({
    data: {
      userId,
      type: "battle",
      score,
      totalQuestions: total,
      correctCount: correct,
      timeMs: 0,
    },
  });

  // 2. 掌握度 + UserPhoneme
  let newMastery = existingUP?.mastery ?? 0;
  if (input.won) newMastery = Math.min(MASTERY_MAX, newMastery + MASTERY_PER_WIN);

  const battleCount = (existingUP?.battleCount ?? 0) + 1;
  const up = await prisma.userPhoneme.upsert({
    where: { userId_phonemeId: { userId, phonemeId: input.phonemeId } },
    create: {
      userId,
      phonemeId: input.phonemeId,
      learnCount: existingUP?.learnCount ?? 0,
      mastery: newMastery,
      isCollected: input.won,
      battleCount: 1,
      masteryLevel: computeMasteryLevel(1),
    },
    update: {
      mastery: newMastery,
      isCollected: alreadyConquered || input.won,
      battleCount,
      masteryLevel: computeMasteryLevel(battleCount),
    },
  });

  // 3. 同步 LearningProgress
  if (input.won) {
    const status = newMastery >= MASTERY_COMPLETED_THRESHOLD ? "completed" : "learning";
    await upsertProgress(userId, input.phonemeId, { status, mastery: newMastery });
  }

  // 4. 掉落材料 + 经验（含防刷）
  let materials = 0;
  let xp = 0;
  let rewardCapped = false;

  if (firstConquer) {
    materials = BATTLE_REWARDS.FIRST_CONQUER_MATERIALS + (perfect ? BATTLE_REWARDS.PERFECT_BONUS_MATERIALS : 0);
    xp = BATTLE_REWARDS.FIRST_CONQUER_XP;
  } else if (isReplay) {
    const allowed = await consumeReplayBudget(userId, input.phonemeId);
    if (allowed) {
      materials = BATTLE_REWARDS.REPLAY_MATERIALS + (perfect ? BATTLE_REWARDS.PERFECT_BONUS_MATERIALS : 0);
      xp = BATTLE_REWARDS.REPLAY_XP;
    } else {
      rewardCapped = true;
    }
  }
  // 失败：无奖励、无惩罚

  let state = { starEnergy: before.starEnergy, forestXP: before.forestXP, forestLevel: before.forestLevel };
  if (materials > 0 || xp > 0) {
    state = await grant(userId, materials, xp);
  }

  // 5. 成就检查（攻克可能触发收集类成就）+ 发放成就材料
  const ach = await achievement.checkAchievements(userId);
  if (ach.totalReward > 0) {
    state = await grant(userId, ach.totalReward, ach.totalReward);
  }

  const info = heroLevelInfo(state.forestXP);

  return {
    won: input.won,
    score,
    firstConquer,
    isReplay,
    rewardCapped,
    mastery: up.mastery,
    masteryLevel: up.masteryLevel,
    battleCount: up.battleCount,
    materialsEarned: materials + ach.totalReward,
    xpEarned: xp + ach.totalReward,
    starEnergy: state.starEnergy,
    hero: {
      level: info.level,
      leveledUp: info.level > beforeLevel,
      maxHp: heroMaxHp(info.level),
      xp: state.forestXP,
      xpIntoLevel: info.xpIntoLevel,
      xpToNextLevel: info.xpToNextLevel,
    },
    newAchievements: ach.unlocked,
  };
}
