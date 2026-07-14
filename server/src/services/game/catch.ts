// =====================================================================
// 捕捉结算 service（S2）—— 取代 v1 战斗结算（battle.ts）。
// 捕声循环只落库结果：捕获/再遇 → 音块 + 掌握度；驯服完成 → 音块（S4 调用）。
// 遭遇过程（候选怪/听辨判定 UI）为前端会话态，此处只接收判定结果。
// 防刷复用 DailyActivity（再遇奖励每日限领）。
// =====================================================================
import prisma from "../../db.js";
import { upsertProgress } from "../progress.js";
import * as achievement from "./achievement.js";
import {
  CATCH_REWARDS,
  CATCH_LIMITS,
  MASTERY_INITIAL,
  MASTERY_PER_TIER,
  MASTERY_COMPLETED_THRESHOLD,
} from "./economy.js";
import { computeMasteryLevel, MASTERY_MAX } from "./hero.js";

export type CatchTier = 1 | 2 | 3;

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * 再遇奖励每日限领检查（复用 DailyActivity.practiceCount 作为「捕声奖励预算」）。
 * 按音标独立计额——每个音标每天各有自己的额度，不与其他音标共享同一个池子
 * （早期实现误把全账号所有音标的 practiceCount 加总判定，导致抓的音标一多就集体触顶）。
 * 返回是否允许发放；允许则计数 +1。
 */
async function consumeReencounterBudget(userId: number, phonemeId: number): Promise<boolean> {
  const date = todayDate();
  const existing = await prisma.dailyActivity.findUnique({
    where: { userId_date_phonemeId: { userId, date, phonemeId } },
  });
  const used = existing?.practiceCount ?? 0;
  if (used >= CATCH_LIMITS.REENCOUNTER_REWARD_MAX_PER_DAY) return false;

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

export interface CatchInput {
  phonemeId: number;
  tier: CatchTier;
  correct: boolean;
  /** 前端判定态，仅供展示参考；是否首捕以服务端 UserPhoneme.isCollected 为准。 */
  isFirstCatch?: boolean;
  /** S11: 倒计时剩余 >50% 时答对；仅在 correct=true 时生效，叠加 FAST_ANSWER_BONUS。 */
  fastAnswer?: boolean;
}

export interface CatchResult {
  correct: boolean;
  firstCatch: boolean;
  isReencounter: boolean;
  rewardCapped: boolean; // 再遇奖励已达每日上限，未发放
  soundBlocksEarned: number;
  soundBlocks: number; // 该音标音块余额
  mastery: number;
  masteryLevel: number;
  isCollected: boolean;
  battleCount: number; // 再遇次数（沿用 @map 列语义）
  newAchievements: Array<{ key: string; name: string; reward: number }>;
}

/** 捕捉结算。phoneme 不存在返回 null（路由 → 404）。 */
export async function settleCatch(userId: number, input: CatchInput): Promise<CatchResult | null> {
  const phoneme = await prisma.phoneme.findUnique({ where: { id: input.phonemeId } });
  if (!phoneme) return null;

  const existingUP = await prisma.userPhoneme.findUnique({
    where: { userId_phonemeId: { userId, phonemeId: input.phonemeId } },
  });
  const alreadyCollected = existingUP?.isCollected ?? false;
  const firstCatch = input.correct && !alreadyCollected;
  const isReencounter = input.correct && alreadyCollected;

  // 失败：无惩罚、无落库变化（怪嗖地钻回草丛，栖息点稍后刷新）
  if (!input.correct) {
    return {
      correct: false,
      firstCatch: false,
      isReencounter: false,
      rewardCapped: false,
      soundBlocksEarned: 0,
      soundBlocks: existingUP?.soundBlocks ?? 0,
      mastery: existingUP?.mastery ?? 0,
      masteryLevel: existingUP?.masteryLevel ?? 1,
      isCollected: alreadyCollected,
      battleCount: existingUP?.battleCount ?? 0,
      newAchievements: [],
    };
  }

  let blocksEarned = 0;
  let rewardCapped = false;
  let newMastery = existingUP?.mastery ?? 0;

  if (firstCatch) {
    blocksEarned = CATCH_REWARDS.FIRST_CATCH_BLOCKS;
    newMastery = MASTERY_INITIAL;
    if (input.fastAnswer) blocksEarned += CATCH_REWARDS.FAST_ANSWER_BONUS;
  } else if (isReencounter) {
    const allowed = await consumeReencounterBudget(userId, input.phonemeId);
    if (allowed) {
      blocksEarned = CATCH_REWARDS.REENCOUNTER_BLOCKS[input.tier];
      newMastery = Math.min(MASTERY_MAX, newMastery + MASTERY_PER_TIER[input.tier]);
      if (input.fastAnswer) blocksEarned += CATCH_REWARDS.FAST_ANSWER_BONUS;
    } else {
      rewardCapped = true;
    }
  }

  const battleCount = (existingUP?.battleCount ?? 0) + 1;
  const up = await prisma.userPhoneme.upsert({
    where: { userId_phonemeId: { userId, phonemeId: input.phonemeId } },
    create: {
      userId,
      phonemeId: input.phonemeId,
      learnCount: existingUP?.learnCount ?? 0,
      mastery: newMastery,
      isCollected: true,
      battleCount: 1,
      masteryLevel: computeMasteryLevel(1),
      soundBlocks: blocksEarned,
    },
    update: {
      mastery: newMastery,
      isCollected: true,
      battleCount,
      masteryLevel: computeMasteryLevel(battleCount),
      soundBlocks: { increment: blocksEarned },
    },
  });

  const status = newMastery >= MASTERY_COMPLETED_THRESHOLD ? "completed" : "learning";
  await upsertProgress(userId, input.phonemeId, { status, mastery: newMastery });

  const ach = await achievement.checkAchievements(userId);

  return {
    correct: true,
    firstCatch,
    isReencounter,
    rewardCapped,
    soundBlocksEarned: blocksEarned,
    soundBlocks: up.soundBlocks,
    mastery: up.mastery,
    masteryLevel: up.masteryLevel,
    isCollected: up.isCollected,
    battleCount: up.battleCount,
    newAchievements: ach.unlocked,
  };
}

export interface TameResult {
  soundBlocksEarned: number;
  soundBlocks: number;
  tamed: true;
}

/**
 * 驯服仪式完成结算（S4 调用）。要求该音标已被捕获，否则返回 null（路由 → 400）。
 * 幂等：已驯服过的音标再次完成仪式（图鉴自愿复看）不重复发放音块奖励，只保持 tamed=true。
 */
export async function settleTame(userId: number, phonemeId: number): Promise<TameResult | null> {
  const up = await prisma.userPhoneme.findUnique({
    where: { userId_phonemeId: { userId, phonemeId } },
  });
  if (!up || !up.isCollected) return null;

  const alreadyTamed = up.tamed;
  const blocksEarned = alreadyTamed ? 0 : CATCH_REWARDS.TAME_COMPLETE_BLOCKS;

  const updated = await prisma.userPhoneme.update({
    where: { userId_phonemeId: { userId, phonemeId } },
    data: { soundBlocks: { increment: blocksEarned }, tamed: true },
  });

  return {
    soundBlocksEarned: blocksEarned,
    soundBlocks: updated.soundBlocks,
    tamed: true,
  };
}
