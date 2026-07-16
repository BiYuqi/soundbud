// =====================================================================
// 捕声经济常量 —— 音块（soundBlocks，per-phoneme 库存）收支表。
// 全部为常量表，不入库。掌握度复用 UserPhoneme.mastery，防刷复用 DailyActivity。
// =====================================================================

/** 捕捉/驯服掉落的音块数量。 */
export const CATCH_REWARDS = {
  FIRST_CATCH_BLOCKS: 3, // 首次捕获成功
  REENCOUNTER_BLOCKS: { 1: 1, 2: 1, 3: 2 } as Record<1 | 2 | 3, number>, // 再遇成功（按 tier）
  TAME_COMPLETE_BLOCKS: 2, // 驯服仪式完成（S4 调用）
  // S11: 遭遇倒计时剩余 >50% 时答对的「快答」加成，叠加在首捕/再遇奖励之上；
  // 再遇路径上该加成与基础奖励共用同一次 REENCOUNTER_REWARD_MAX_PER_DAY 预算判定
  // （budget 超限则基础与快答加成一起归零，不单独发放）。
  FAST_ANSWER_BONUS: 1,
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

/**
 * S18.2 军团改源(原=已合成单词实体,合成台退役后改为已驯服音标怪 UserPhoneme.tamed)。
 * 军团加伤公式沿用前端 legionDamage = legion.length * BATTLE_CONFIG.LEGION_AUTO_DAMAGE(1)
 * (client/src/game/battleConfig.ts,数值本身不改),这里只限定同时生效的军团数量上限,
 * 避免驯服数一路涨到 48 时军团伤害线性失控压过听辨主伤。推导：
 * 1) 改动前 legion 取自 builds.slice(0, 6)——8 个 MVP 配方词，老玩家典型进度下最多也就
 *    造出 6~8 个实体，早已顶到这个硬编码的 6 上限，即"改动前 8-10 个实体的加伤"实际就是
 *    封顶值 6，不是随实体数线性增长。
 * 2) 沿用同一个上限 6：驯服数 ≥6 时（典型进度 10-15 只，含在内）legionDamage 恒为 6，
 *    与改动前数值严格一致，玩家感知不到差异。
 * 3) 满驯服 48 只时同样封顶在 6：典型回合玩家伤害 = BASE_DAMAGE(6) + 连击加成（稳态平均
 *    2~3）≈8~9，legionDamage 占比 6/(6+8)≈43%~6/(6+9)=40%，落在"不超过~40%"目标区间
 *    （首回合尚无连击时的极端下限不纳入此目标，那是罕见的瞬时状态）。
 */
export const LEGION_MAX_ACTIVE = 6;

// =====================================================================
// S6 已核对，数值维持不变。理由：
// 1) CATCH_REWARDS 三项数字与 game-design.md §6 原文（首捕×3/再遇×1~2/驯服×2）逐字一致。
// 2) 实测 8 个 MVP 配方（tree/cloud/home/hut/wood/lamb/red/grass）查 WordPhoneme：
//    每词 2~4 个音标，且全部互不重复（无同词内重复音标），平均 3.125 个/词。
//    造词消耗 = 配方里每个不同音标各 1 块；首捕单个音标只给 3 块（该音标自身），
//    并不会让"造一个新词"整体免代价——因为一个词需要集齐好几个不同的音标，
//    这本身就要求玩家去做 2~4 次不同的捕捉遭遇，天然落在设计目标"≈2-3 次遭遇"区间。
//    首捕/驯服给的少量盈余（3+2=5 块 vs 单个词位只需 1 块）用于覆盖"同一音标被多个词复用"
//    的场景（如 red/wood 都要 /d/），不会让单个新词毫无消耗感。
// 3) CATCH_LIMITS.REENCOUNTER_REWARD_MAX_PER_DAY=5 未改动（结构与数字均维持，防刷已够用）。
// =====================================================================
