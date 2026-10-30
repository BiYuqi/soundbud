// 移植自 server/src/services/game/battle.ts + routes/battle.ts 的参数校验(海盗湾每日 Boss)。
// 日期按本机本地日期(原为 UTC);每日 Boss 状态按 day 隔离,第二天自然是新的一天。
import type { BattleSettleResponse, BattleTodayResponse } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { localDateKey } from "../storage/save-store";
import { apiError } from "./api-error";
import { findPhoneme } from "./catalog";
import { settleCatch } from "./catch-service";
import { LEGION_MAX_ACTIVE } from "./game/economy";

export const BATTLE_CONFIG = {
  BOSS_BASE_HP: 160,
  BOSS_HP_PER_CAUGHT: 10,
  MAX_ROUNDS: 15,
  FIRST_VICTORY_BONUS_BLOCKS: 2,
} as const;

interface BossStateSnapshot {
  day: string;
  bossMaxHp: number;
  damageDealt: number;
  victories: number;
  caughtCount: number;
}

/** 当日 Boss 状态最小快照:不存在则不落库,只用 caughtCount 现算 bossMaxHp。 */
function loadBossState(save: SaveV1, day: string): BossStateSnapshot {
  const state = save.bossStates.find((s) => s.day === day);
  const caughtCount = save.userPhonemes.filter((u) => u.isCollected).length;
  const bossMaxHp = BATTLE_CONFIG.BOSS_BASE_HP + BATTLE_CONFIG.BOSS_HP_PER_CAUGHT * caughtCount;
  return {
    day,
    bossMaxHp,
    damageDealt: state?.damageDealt ?? 0,
    victories: state?.victories ?? 0,
    caughtCount,
  };
}

/** mastery 升序(稳定,同值保持插入顺序)的已捕获音标。 */
function collectedByMastery(save: SaveV1) {
  return save.userPhonemes.filter((u) => u.isCollected).sort((a, b) => a.mastery - b.mastery);
}

export function getTodayBattle(save: SaveV1, now: Date = new Date()): BattleTodayResponse {
  const day = localDateKey(now);
  const snapshot = loadBossState(save, day);
  const userPhonemes = collectedByMastery(save);

  const bossHp = Math.max(0, snapshot.bossMaxHp - snapshot.damageDealt);
  const wonToday = snapshot.bossMaxHp > 0 && snapshot.damageDealt >= snapshot.bossMaxHp;

  const legion = userPhonemes
    .filter((up) => up.tamed)
    .slice(0, LEGION_MAX_ACTIVE)
    .map((up) => ({ phonemeId: up.phonemeId, symbol: findPhoneme(up.phonemeId)?.symbol ?? "" }));

  const phonemePool = userPhonemes.map((up) => ({
    phonemeId: up.phonemeId,
    symbol: findPhoneme(up.phonemeId)?.symbol ?? "",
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

/** 回合结算:奖励一律本地重算,入账复用 settleCatch(tier 固定 1、非首捕)。 */
export function settleBattleRound(
  save: SaveV1,
  rounds: BattleRoundInput[],
  damageDealt: number,
  now: Date = new Date(),
): BattleSettleResponse {
  if (
    !Array.isArray(rounds) ||
    !rounds.every(
      (r) => r && typeof r === "object" && typeof r.phonemeId === "number" && typeof r.correct === "boolean",
    ) ||
    typeof damageDealt !== "number"
  ) {
    throw apiError("VALIDATION_ERROR", "rounds ({phonemeId, correct}[]) and damageDealt (number) are required");
  }

  const day = localDateKey(now);
  const before = loadBossState(save, day);
  const wonBefore = before.bossMaxHp > 0 && before.damageDealt >= before.bossMaxHp;

  const rewards: BattleSettleResponse["rewards"] = [];
  for (const round of rounds) {
    if (!findPhoneme(round.phonemeId)) continue; // 查无此音标:跳过,不报错
    const result = settleCatch(
      save,
      { phonemeId: round.phonemeId, tier: 1, correct: round.correct, isFirstCatch: false },
      now,
    );
    rewards.push({
      phonemeId: round.phonemeId,
      correct: round.correct,
      blocksEarned: result.soundBlocksEarned,
      mastery: result.mastery,
      masteryLevel: result.masteryLevel,
      rewardCapped: result.rewardCapped,
    });
  }

  const newDamageDealt = Math.min(before.damageDealt + Math.max(0, damageDealt), before.bossMaxHp);

  let state = save.bossStates.find((s) => s.day === day);
  if (state) {
    state.damageDealt = newDamageDealt;
  } else {
    state = { day, damageDealt: newDamageDealt, victories: before.victories };
    save.bossStates.push(state);
  }

  const wonAfter = before.bossMaxHp > 0 && newDamageDealt >= before.bossMaxHp;
  const justWon = !wonBefore && wonAfter;

  let victories = state.victories;
  let firstVictoryBonus: BattleSettleResponse["firstVictoryBonus"] = null;

  if (justWon) {
    // 首胜额外奖励:给掌握度最低的已捕获音标 +N 音块(此时重读,含本次回合入账后的 mastery)。
    const lowestMastery = collectedByMastery(save)[0];
    if (lowestMastery) {
      lowestMastery.soundBlocks += BATTLE_CONFIG.FIRST_VICTORY_BONUS_BLOCKS;
      firstVictoryBonus = {
        phonemeId: lowestMastery.phonemeId,
        blocks: BATTLE_CONFIG.FIRST_VICTORY_BONUS_BLOCKS,
      };
    }
    victories = state.victories + 1;
    state.victories = victories;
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
