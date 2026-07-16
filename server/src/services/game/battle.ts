// =====================================================================
// 海盗湾 Boss 战结算 service（S14.2）—— 每日 Boss 血量持久化 + 回合奖励结算。
// 打击反馈（伤害数值/连击/暴击）全在前端，后端只管血量累计和奖励入账。
// 奖励入账唯一入口复用 catch.ts 的 settleCatch（音块/掌握度/防刷预算都在那），
// 这里不重复写平行的入账逻辑。回合里的音标一定是玩家已捕获的，所以永远
// isFirstCatch:false、tier 固定传 1（战斗回合密集，给太高会通胀）。
// =====================================================================
import prisma from "../../db.js";
import { settleCatch } from "./catch.js";
import { LEGION_MAX_ACTIVE } from "./economy.js";

// 血量池按用户反馈翻倍(80→160 / 5→10):原数值下正常强度一次战斗会话(~15 回合,连击/暴击
// 每回合均伤 10~20)就能把 Boss 打空,当天打完就再没有正式挑战可打,只能看着空血条——见
// battle.tsx wonToday 处理的注释。
export const BATTLE_CONFIG = {
  BOSS_BASE_HP: 160,
  BOSS_HP_PER_CAUGHT: 10,
  MAX_ROUNDS: 15,
  FIRST_VICTORY_BONUS_BLOCKS: 2,
} as const;

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

interface BossStateSnapshot {
  day: string;
  bossMaxHp: number;
  damageDealt: number;
  victories: number;
  caughtCount: number;
}

/** 当日 Boss 状态最小快照：不存在则不落库，只用 caughtCount 现算 bossMaxHp。 */
async function loadBossState(userId: number, day: string): Promise<BossStateSnapshot> {
  const [state, caughtCount] = await Promise.all([
    prisma.userBossState.findUnique({ where: { userId_day: { userId, day } } }),
    prisma.userPhoneme.count({ where: { userId, isCollected: true } }),
  ]);
  const bossMaxHp = BATTLE_CONFIG.BOSS_BASE_HP + BATTLE_CONFIG.BOSS_HP_PER_CAUGHT * caughtCount;
  return {
    day,
    bossMaxHp,
    damageDealt: state?.damageDealt ?? 0,
    victories: state?.victories ?? 0,
    caughtCount,
  };
}

export interface BattleTodayResult {
  day: string;
  bossMaxHp: number;
  bossHp: number;
  damageDealt: number;
  wonToday: boolean;
  victories: number;
  caughtCount: number;
  /** S18.2:军团改源为已驯服音标怪(原为已合成单词实体,合成台已退役)。 */
  legion: Array<{ phonemeId: number; symbol: string }>;
  phonemePool: Array<{ phonemeId: number; symbol: string; mastery: number }>;
}

/** GET /api/battle/today — Boss 血条 + 军团站位 + 出题池（前端按 mastery 加权出题）。 */
export async function getTodayBattle(userId: number): Promise<BattleTodayResult> {
  const day = todayDate();

  const [snapshot, userPhonemes] = await Promise.all([
    loadBossState(userId, day),
    prisma.userPhoneme.findMany({
      where: { userId, isCollected: true },
      include: { phoneme: { select: { symbol: true } } },
      orderBy: { mastery: "asc" },
    }),
  ]);

  const bossHp = Math.max(0, snapshot.bossMaxHp - snapshot.damageDealt);
  const wonToday = snapshot.bossMaxHp > 0 && snapshot.damageDealt >= snapshot.bossMaxHp;

  // 军团 = 已驯服音标怪(tamed),数量封顶 LEGION_MAX_ACTIVE(见 economy.ts 推导注释)。
  const legion = userPhonemes
    .filter((up) => up.tamed)
    .slice(0, LEGION_MAX_ACTIVE)
    .map((up) => ({ phonemeId: up.phonemeId, symbol: up.phoneme.symbol }));

  const phonemePool = userPhonemes.map((up) => ({
    phonemeId: up.phonemeId,
    symbol: up.phoneme.symbol,
    mastery: up.mastery,
  }));

  return {
    day,
    bossMaxHp: snapshot.bossMaxHp,
    bossHp,
    damageDealt: snapshot.damageDealt,
    wonToday,
    victories: snapshot.victories,
    caughtCount: snapshot.caughtCount,
    legion,
    phonemePool,
  };
}

export interface BattleRoundInput {
  phonemeId: number;
  correct: boolean;
}

export interface BattleSettleResult {
  bossMaxHp: number;
  bossHp: number;
  damageDealt: number;
  victories: number;
  justWon: boolean;
  firstVictoryBonus: { phonemeId: number; blocks: number } | null;
  rewards: Array<{
    phonemeId: number;
    correct: boolean;
    blocksEarned: number;
    mastery: number;
    masteryLevel: number;
    rewardCapped: boolean;
  }>;
}

/**
 * POST /api/battle/settle — 服务端重算奖励（不信客户端金额）。
 * 每个回合都过 settleCatch（correct:false 时该函数本就是无副作用的只读返回，
 * 沿用其现有语义，不额外分支）；damageDealt 累加封顶 bossMaxHp，幂等 upsert 落库。
 */
export async function settleBattleRound(
  userId: number,
  rounds: BattleRoundInput[],
  damageDealt: number,
): Promise<BattleSettleResult> {
  const day = todayDate();
  const before = await loadBossState(userId, day);
  const wonBefore = before.bossMaxHp > 0 && before.damageDealt >= before.bossMaxHp;

  const rewards: BattleSettleResult["rewards"] = [];
  for (const round of rounds) {
    const result = await settleCatch(userId, {
      phonemeId: round.phonemeId,
      tier: 1,
      correct: round.correct,
      isFirstCatch: false,
    });
    if (!result) continue; // phonemeId 查无此音标：跳过，不报错
    rewards.push({
      phonemeId: round.phonemeId,
      correct: round.correct,
      blocksEarned: result.soundBlocksEarned,
      mastery: result.mastery,
      masteryLevel: result.masteryLevel,
      rewardCapped: result.rewardCapped,
    });
  }

  const newDamageDealt = Math.min(
    before.damageDealt + Math.max(0, damageDealt),
    before.bossMaxHp,
  );

  const state = await prisma.userBossState.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, damageDealt: newDamageDealt, victories: before.victories },
    update: { damageDealt: newDamageDealt },
  });

  const wonAfter = before.bossMaxHp > 0 && newDamageDealt >= before.bossMaxHp;
  const justWon = !wonBefore && wonAfter;

  let victories = state.victories;
  let firstVictoryBonus: BattleSettleResult["firstVictoryBonus"] = null;

  if (justWon) {
    // 首胜额外奖励：给掌握度最低的已捕获音标 +N 音块（必须落库持久化）。
    const lowestMastery = await prisma.userPhoneme.findFirst({
      where: { userId, isCollected: true },
      orderBy: { mastery: "asc" },
    });
    if (lowestMastery) {
      await prisma.userPhoneme.update({
        where: { id: lowestMastery.id },
        data: { soundBlocks: { increment: BATTLE_CONFIG.FIRST_VICTORY_BONUS_BLOCKS } },
      });
      firstVictoryBonus = {
        phonemeId: lowestMastery.phonemeId,
        blocks: BATTLE_CONFIG.FIRST_VICTORY_BONUS_BLOCKS,
      };
    }
    victories = state.victories + 1;
    await prisma.userBossState.update({ where: { id: state.id }, data: { victories } });
  }

  return {
    bossMaxHp: before.bossMaxHp,
    bossHp: Math.max(0, before.bossMaxHp - newDamageDealt),
    damageDealt: newDamageDealt,
    victories,
    justWon,
    firstVictoryBonus,
    rewards,
  };
}
