// =====================================================================
// 勇者成长常量 —— 等级/经验曲线、HP、技能解锁、战斗经济（首版，可在 G5/G6 调参）
// 全部为**常量表，不入库**。经验值复用 User.forestXP，等级复用 User.forestLevel。
// =====================================================================

/** 勇者最高等级（超过则封顶，经验继续累计但等级不再升）。 */
export const HERO_MAX_LEVEL = 20;

/**
 * 升到第 L 级所需的「累计」经验（index = 等级）。
 * 采用平缓二次曲线：cum(L) = 50*(L-1) + 25*(L-1)*(L-2)。
 * L1=0, L2=50, L3=150, L4=300, L5=500, L6=750 ...
 */
export const HERO_XP_CURVE: number[] = (() => {
  const curve: number[] = [0, 0]; // index 0 占位，index 1 = 等级1
  for (let level = 2; level <= HERO_MAX_LEVEL; level++) {
    curve[level] = 50 * (level - 1) + 25 * (level - 1) * (level - 2);
  }
  return curve;
})();

/** 根据累计经验计算勇者等级（连续 1..HERO_MAX_LEVEL）。 */
export function computeHeroLevel(xp: number): number {
  let level = 1;
  for (let l = 1; l <= HERO_MAX_LEVEL; l++) {
    if (xp >= HERO_XP_CURVE[l]) level = l;
  }
  return level;
}

/** 当前等级信息：本级起点、下一级门槛、距离升级还差多少。 */
export function heroLevelInfo(xp: number): {
  level: number;
  currentLevelXP: number;
  nextLevelXP: number | null;
  xpIntoLevel: number;
  xpToNextLevel: number | null;
} {
  const level = computeHeroLevel(xp);
  const currentLevelXP = HERO_XP_CURVE[level];
  const nextLevelXP = level < HERO_MAX_LEVEL ? HERO_XP_CURVE[level + 1] : null;
  return {
    level,
    currentLevelXP,
    nextLevelXP,
    xpIntoLevel: xp - currentLevelXP,
    xpToNextLevel: nextLevelXP === null ? null : nextLevelXP - xp,
  };
}

/** 等级 → 勇者最大 HP。基础 100，每级 +20。 */
export function heroMaxHp(level: number): number {
  return 100 + (level - 1) * 20;
}

// =====================
// 技能解锁表（按等级解锁；战斗加成为**前端会话态**修正，此处只声明）
// =====================
export interface HeroSkill {
  key: string;
  name: string;
  unlockLevel: number;
  effect: string; // 供前端战斗引擎识别的效果键
  description: string;
}

export const HERO_SKILLS: HeroSkill[] = [
  { key: "combo_boost", name: "⚡ 连击强化", unlockLevel: 2, effect: "combo_damage_up", description: "连击时额外伤害 +10%" },
  { key: "heal", name: "💗 战斗回血", unlockLevel: 3, effect: "heal_on_streak", description: "连续答对 3 题回复少量 HP" },
  { key: "crit_up", name: "🎯 暴击强化", unlockLevel: 5, effect: "crit_chance_up", description: "暴击率 +10%" },
  { key: "shield", name: "🛡️ 护盾术", unlockLevel: 8, effect: "first_mistake_shield", description: "每场战斗首次答错不扣血" },
  { key: "double_strike", name: "⚔️ 二连击", unlockLevel: 12, effect: "max_combo_double", description: "满连击时额外发动一次攻击" },
];

/** 某等级已解锁的技能。 */
export function unlockedSkills(level: number): HeroSkill[] {
  return HERO_SKILLS.filter((s) => s.unlockLevel <= level);
}

// =====================
// 战斗经济（材料 = starEnergy；经验 = forestXP）—— 首版，可调参
// =====================
export const BATTLE_REWARDS = {
  FIRST_CONQUER_MATERIALS: 30, // 首次攻克掉落材料
  FIRST_CONQUER_XP: 40,        // 首次攻克经验
  WIN_MATERIALS: 10,           // 普通胜利材料
  WIN_XP: 15,                  // 普通胜利经验
  REPLAY_MATERIALS: 5,         // 再战强化材料（已攻克重打）
  REPLAY_XP: 5,                // 再战强化经验
  PERFECT_BONUS_MATERIALS: 10, // 满分（全对）额外材料
} as const;

/** 战斗奖励每日防刷：再战强化每日限领次数（复用 DailyActivity.practiceCount）。 */
export const BATTLE_LIMITS = {
  REPLAY_REWARD_MAX_PER_DAY: 5,
} as const;

/** 每次攻克提升的掌握度；满值 100。 */
export const MASTERY_PER_WIN = 20;
export const MASTERY_MAX = 100;

/** 精通等级（1..5）由累计战斗次数推导（每 2 次战斗 +1 级）。 */
export function computeMasteryLevel(battleCount: number): number {
  return Math.min(5, Math.max(1, 1 + Math.floor(battleCount / 2)));
}

// =====================
// 战斗平衡（HP / 伤害 / 连击 / 暴击）——首版参考值。
// ⚠️ 战斗过程态为**纯前端会话态**（见 game-design §8），G5 前端据此实现并调手感，
//    后端只落库结果。此处仅作单一数值来源，方便前后端对齐首版数值。
// =====================
export const BATTLE_BALANCE = {
  /** 发音怪 HP：按音标 difficulty(1-3) 取值。 */
  monsterHpByDifficulty: { 1: 60, 2: 90, 3: 120 } as Record<number, number>,
  heroBaseDamage: 20,       // 答对基础伤害
  comboDamageStep: 5,       // 每层连击附加伤害
  monsterDamage: 15,        // 答错时怪反击伤害
  critChance: 0.15,         // 暴击基础概率
  critMultiplier: 2,        // 暴击倍率
} as const;
