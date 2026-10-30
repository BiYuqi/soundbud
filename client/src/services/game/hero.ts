// 移植自 server/src/services/game/hero.ts —— 仅保留当前被 forest/catch/星能量使用的部分
// (等级曲线、HP、技能表、掌握度上限与精通等级)。BATTLE_REWARDS/BATTLE_BALANCE 等无调用方的常量未移植。

export const HERO_MAX_LEVEL = 20;

/** cum(L) = 50*(L-1) + 25*(L-1)*(L-2);index = 等级。 */
export const HERO_XP_CURVE: number[] = (() => {
  const curve: number[] = [0, 0];
  for (let level = 2; level <= HERO_MAX_LEVEL; level++) {
    curve[level] = 50 * (level - 1) + 25 * (level - 1) * (level - 2);
  }
  return curve;
})();

export function computeHeroLevel(xp: number): number {
  let level = 1;
  for (let l = 1; l <= HERO_MAX_LEVEL; l++) {
    if (xp >= HERO_XP_CURVE[l]) level = l;
  }
  return level;
}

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

export function heroMaxHp(level: number): number {
  return 100 + (level - 1) * 20;
}

export interface HeroSkill {
  key: string;
  name: string;
  unlockLevel: number;
  effect: string;
  description: string;
}

export const HERO_SKILLS: HeroSkill[] = [
  { key: "combo_boost", name: "⚡ 连击强化", unlockLevel: 2, effect: "combo_damage_up", description: "连击时额外伤害 +10%" },
  { key: "heal", name: "💗 战斗回血", unlockLevel: 3, effect: "heal_on_streak", description: "连续答对 3 题回复少量 HP" },
  { key: "crit_up", name: "🎯 暴击强化", unlockLevel: 5, effect: "crit_chance_up", description: "暴击率 +10%" },
  { key: "shield", name: "🛡️ 护盾术", unlockLevel: 8, effect: "first_mistake_shield", description: "每场战斗首次答错不扣血" },
  { key: "double_strike", name: "⚔️ 二连击", unlockLevel: 12, effect: "max_combo_double", description: "满连击时额外发动一次攻击" },
];

export function unlockedSkills(level: number): HeroSkill[] {
  return HERO_SKILLS.filter((s) => s.unlockLevel <= level);
}

export const MASTERY_MAX = 100;

/** 精通等级(1..5)由累计战斗次数推导(每 2 次 +1 级)。 */
export function computeMasteryLevel(battleCount: number): number {
  return Math.min(5, Math.max(1, 1 + Math.floor(battleCount / 2)));
}
