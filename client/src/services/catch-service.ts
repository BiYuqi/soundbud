// 移植自 server/src/services/game/catch.ts + routes/catch.ts 的参数校验(捕捉/再遇/驯服结算)。
import type { CatchResultRequest, CatchResultResponse, CatchTameResponse } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { localDateKey } from "../storage/save-store";
import { apiError } from "./api-error";
import { findPhoneme } from "./catalog";
import { checkAchievements } from "./achievement-service";
import { upsertProgress } from "./progress-service";
import { createUserPhoneme, findUserPhoneme } from "./user-phoneme";
import {
  CATCH_LIMITS,
  CATCH_REWARDS,
  MASTERY_COMPLETED_THRESHOLD,
  MASTERY_INITIAL,
  MASTERY_PER_TIER,
} from "./game/economy";
import { MASTERY_MAX, computeMasteryLevel } from "./game/hero";

/**
 * 再遇奖励每日限领(复用 dailyActivities.practiceCount 作「捕声奖励预算」),按音标独立计额。
 * 允许则计数 +1 并返回 true。
 */
function consumeReencounterBudget(save: SaveV1, phonemeId: number, now: Date): boolean {
  const date = localDateKey(now);
  const existing = save.dailyActivities.find((a) => a.date === date && a.phonemeId === phonemeId);
  const used = existing?.practiceCount ?? 0;
  if (used >= CATCH_LIMITS.REENCOUNTER_REWARD_MAX_PER_DAY) return false;

  if (existing) {
    existing.practiceCount += 1;
  } else {
    // 与 starEnergy.getOrCreateDailyActivity 同样:新的一天创建记录时清掉往日记录。
    save.dailyActivities = save.dailyActivities.filter((a) => a.date === date);
    save.dailyActivities.push({ date, phonemeId, learnCount: 0, practiceCount: 1, rewardEnergy: 0 });
  }
  return true;
}

/** 捕捉结算(含 routes/catch.ts 的入参校验)。 */
export function settleCatch(
  save: SaveV1,
  input: CatchResultRequest,
  now: Date = new Date(),
): CatchResultResponse {
  if (
    typeof input.phonemeId !== "number" ||
    typeof input.correct !== "boolean" ||
    (input.tier !== 1 && input.tier !== 2 && input.tier !== 3) ||
    (input.fastAnswer !== undefined && typeof input.fastAnswer !== "boolean")
  ) {
    throw apiError("VALIDATION_ERROR", "phonemeId, correct, tier(1|2|3) are required");
  }
  if (!findPhoneme(input.phonemeId)) throw apiError("NOT_FOUND", "发音怪不存在");

  const existingUP = findUserPhoneme(save, input.phonemeId);
  const alreadyCollected = existingUP?.isCollected ?? false;
  const firstCatch = input.correct && !alreadyCollected;
  const isReencounter = input.correct && alreadyCollected;

  // 失败:无惩罚、无落库变化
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
    const allowed = consumeReencounterBudget(save, input.phonemeId, now);
    if (allowed) {
      blocksEarned = CATCH_REWARDS.REENCOUNTER_BLOCKS[input.tier];
      newMastery = Math.min(MASTERY_MAX, newMastery + MASTERY_PER_TIER[input.tier]);
      if (input.fastAnswer) blocksEarned += CATCH_REWARDS.FAST_ANSWER_BONUS;
    } else {
      rewardCapped = true;
    }
  }

  const battleCount = (existingUP?.battleCount ?? 0) + 1;
  let up;
  if (existingUP) {
    existingUP.mastery = newMastery;
    existingUP.isCollected = true;
    existingUP.battleCount = battleCount;
    existingUP.masteryLevel = computeMasteryLevel(battleCount);
    existingUP.soundBlocks += blocksEarned;
    up = existingUP;
  } else {
    up = createUserPhoneme(save, input.phonemeId, {
      learnCount: 0,
      mastery: newMastery,
      isCollected: true,
      battleCount: 1,
      masteryLevel: computeMasteryLevel(1),
      soundBlocks: blocksEarned,
    });
  }

  const status = newMastery >= MASTERY_COMPLETED_THRESHOLD ? "completed" : "learning";
  upsertProgress(save, input.phonemeId, { status, mastery: newMastery }, now);

  // 注意:与原逻辑一致,这里解锁成就但不发放成就奖励(只有 PUT /progress 路径会发)。
  const ach = checkAchievements(save, now);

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

/** 驯服仪式完成结算;未捕获 → 400 NOT_TAMEABLE;幂等(已驯服不重复发音块)。 */
export function settleTame(save: SaveV1, phonemeId: number): CatchTameResponse {
  if (typeof phonemeId !== "number") throw apiError("VALIDATION_ERROR", "phonemeId is required");
  const up = findUserPhoneme(save, phonemeId);
  if (!up || !up.isCollected) throw apiError("NOT_TAMEABLE", "该发音怪尚未被捕获");

  const blocksEarned = up.tamed ? 0 : CATCH_REWARDS.TAME_COMPLETE_BLOCKS;
  up.soundBlocks += blocksEarned;
  up.tamed = true;
  return { soundBlocksEarned: blocksEarned, soundBlocks: up.soundBlocks, tamed: true };
}
