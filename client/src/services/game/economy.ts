// 移植自 server/src/services/game/economy.ts(去掉长篇推导注释,数值逐字保持)。

export const CATCH_REWARDS = {
  FIRST_CATCH_BLOCKS: 3,
  REENCOUNTER_BLOCKS: { 1: 1, 2: 1, 3: 2 } as Record<1 | 2 | 3, number>,
  TAME_COMPLETE_BLOCKS: 2,
  FAST_ANSWER_BONUS: 1,
} as const;

export const CATCH_LIMITS = {
  REENCOUNTER_REWARD_MAX_PER_DAY: 5,
} as const;

export const MASTERY_INITIAL = 20;
export const MASTERY_PER_TIER: Record<1 | 2 | 3, number> = { 1: 5, 2: 10, 3: 15 };
export const MASTERY_COMPLETED_THRESHOLD = 80;

/** 军团同时生效数量上限(S18.2)。 */
export const LEGION_MAX_ACTIVE = 6;
