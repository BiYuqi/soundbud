// S14 海盗湾战斗数值 —— 纯展示层常量,判分/伤害全在客户端确定性计算,
// 后端只管血量持久化与奖励入账(server/src/services/game/battle.ts 的 BATTLE_CONFIG 是另一份,
// 管的是 bossMaxHp/回合上限等服务端字段,两边同名常量各管各的,数值上 MAX_ROUNDS 保持一致)。
export const BATTLE_CONFIG = {
  MAX_ROUNDS: 15,
  BASE_DAMAGE: 6,
  COMBO_DAMAGE_STEP: 1,
  COMBO_DAMAGE_CAP: 5,
  CRIT_TIME_RATIO: 0.6,
  CRIT_MULTIPLIER: 1.5,
  HEARTS_MAX: 3,
  LEGION_AUTO_DAMAGE: 1,
} as const;

/** 答对时的伤害计算:基础 + 连击加成(封顶),会心再乘系数。 */
export function computeDamage(comboCount: number, isCrit: boolean): number {
  const comboBonus = Math.min(comboCount * BATTLE_CONFIG.COMBO_DAMAGE_STEP, BATTLE_CONFIG.COMBO_DAMAGE_CAP);
  const base = BATTLE_CONFIG.BASE_DAMAGE + comboBonus;
  return isCrit ? Math.round(base * BATTLE_CONFIG.CRIT_MULTIPLIER) : base;
}
