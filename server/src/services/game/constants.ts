// 森林等级阶段表 — 根据 forestXP 判断
export interface ForestStage {
  level: number;
  requiredXP: number;
  name: string;
  visual: string;
}

export const FOREST_STAGES: ForestStage[] = [
  { level: 1, requiredXP: 0, name: "音标草地", visual: "🌱 空地+小树苗+1精灵" },
  { level: 3, requiredXP: 150, name: "发音小树林", visual: "🌿 更多树+小溪+3精灵" },
  { level: 5, requiredXP: 400, name: "元音森林", visual: "🌳 茂密树木+花朵+可解锁元音精灵" },
  { level: 8, requiredXP: 900, name: "辅音山谷", visual: "⛰️ 山脉+洞穴+可解锁辅音精灵" },
  { level: 12, requiredXP: 1800, name: "声音瀑布", visual: "🌊 瀑布+彩虹+隐藏精灵" },
  { level: 16, requiredXP: 3500, name: "音标城堡", visual: "🏰 城堡+花园+全部精灵" },
  { level: 20, requiredXP: 6000, name: "音标王国", visual: "👑 王国全景+传说精灵" },
];

/** 根据 forestXP 计算当前森林等级 */
export function computeForestLevel(forestXP: number): number {
  let level = 1;
  for (const stage of FOREST_STAGES) {
    if (forestXP >= stage.requiredXP) {
      level = stage.level;
    }
  }
  return level;
}

/** 获取当前森林阶段信息 */
export function getForestStage(forestLevel: number): ForestStage {
  // 找到不超过当前等级的最近阶段
  let stage = FOREST_STAGES[0];
  for (const s of FOREST_STAGES) {
    if (forestLevel >= s.level) {
      stage = s;
    }
  }
  return stage;
}

// =====================
// 星星能量规则
// =====================
export const ENERGY_REWARDS = {
  FIRST_DISCOVERY: 20,     // 首次发现精灵
  DAILY_LEARN: 5,          // 每日学习同一音标
  PRACTICE_PERFECT: 10,    // 练习 ≥80分
  PRACTICE_GOOD: 5,        // 练习 60-79分
  DAILY_QUEST: 5,          // 完成单个每日任务
  ALL_DAILY_QUESTS: 20,    // 完成全部每日任务（宝箱）
  STREAK_DAY: 5,           // 连续打卡+1天
  ACHIEVEMENT_MIN: 30,     // 解锁成就（最低）
  ACHIEVEMENT_MID: 50,     // 解锁成就（中等）
  ACHIEVEMENT_MAX: 200,    // 解锁成就（传说）
} as const;

export const ENERGY_COSTS = {
  FEED_SPRITE: 10,         // 喂精灵
  CHEST_SMALL: 20,         // 小宝箱
  CHEST_MEDIUM: 50,        // 中宝箱
  CHEST_LARGE: 100,        // 大宝箱
  GAME_TICKET: 30,         // 游戏券
} as const;

// 每日限制
export const DAILY_LIMITS = {
  PHONEME_LEARN_PER_DAY: 1,    // 每个音标每天学习奖励次数
  PRACTICE_REWARD_MAX: 5,      // 每天练习奖励次数
} as const;

// =====================
// 每日任务定义
// =====================
export interface DailyQuestDef {
  key: string;
  label: string;
  target: number;
}

export const DAILY_QUESTS: DailyQuestDef[] = [
  { key: "learn_3", label: "学习 3 个音标", target: 3 },
  { key: "practice_1", label: "完成一次发音训练", target: 1 },
  { key: "collect_10", label: "收集 10 颗星星能量", target: 10 },
  { key: "challenge_1", label: "挑战一次小游戏", target: 1 },
];

// =====================
// 成就定义
// =====================
export interface AchievementDef {
  key: string;
  name: string;
  condition: string;
  reward: number;
  hidden: boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { key: "first_learn", name: "🌱 新手冒险家", condition: "第一次学习音标", reward: 30, hidden: false },
  { key: "vowel_explorer", name: "🌸 元音探索者", condition: "收集 20 个元音精灵", reward: 50, hidden: false },
  { key: "consonant_explorer", name: "⛰️ 辅音探索者", condition: "收集 28 个辅音精灵", reward: 50, hidden: false },
  { key: "all_collected", name: "🏆 精灵大师", condition: "收集全部 48 个精灵", reward: 200, hidden: false },
  { key: "streak_3", name: "🔥 三天坚持", condition: "连续 3 天学习", reward: 30, hidden: false },
  { key: "streak_7", name: "🔥 一周勇士", condition: "连续 7 天学习", reward: 60, hidden: false },
  { key: "streak_30", name: "👑 月度传说", condition: "连续 30 天学习", reward: 200, hidden: false },
  { key: "perfect_5", name: "💯 完美主义", condition: "5 次满分练习", reward: 80, hidden: false },
  { key: "battle_20", name: "⚔️ 百战勇者", condition: "再战强化 20 次", reward: 100, hidden: true },
  { key: "night_owl", name: "🦉 夜猫子", condition: "晚上 9 点后学习", reward: 50, hidden: true },
];
