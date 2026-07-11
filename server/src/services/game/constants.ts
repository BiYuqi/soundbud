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
