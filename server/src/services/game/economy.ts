// =====================================================================
// 捕声经济常量 —— 音块（soundBlocks，per-phoneme 库存）收支表。
// 全部为常量表，不入库。掌握度复用 UserPhoneme.mastery，防刷复用 DailyActivity。
// =====================================================================

/** 捕捉/驯服掉落的音块数量。 */
export const CATCH_REWARDS = {
  FIRST_CATCH_BLOCKS: 3, // 首次捕获成功
  REENCOUNTER_BLOCKS: { 1: 1, 2: 1, 3: 2 } as Record<1 | 2 | 3, number>, // 再遇成功（按 tier）
  TAME_COMPLETE_BLOCKS: 2, // 驯服仪式完成（S4 调用）
} as const;

/** 再遇奖励每日防刷（复用 DailyActivity.practiceCount 计数）。 */
export const CATCH_LIMITS = {
  REENCOUNTER_REWARD_MAX_PER_DAY: 5,
} as const;

/** 首次捕获后的掌握度起始值；再遇成功按 tier 递增，封顶值见 hero.ts 的 MASTERY_MAX。 */
export const MASTERY_INITIAL = 20;
export const MASTERY_PER_TIER: Record<1 | 2 | 3, number> = { 1: 5, 2: 10, 3: 15 };

/** 达到「已完成」学习状态（LearningProgress.status）的掌握度门槛。 */
export const MASTERY_COMPLETED_THRESHOLD = 80;
