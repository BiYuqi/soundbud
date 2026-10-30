import { readSave, updateSave } from "../storage/save-store";
import { getTodayBattle, settleBattleRound } from "../services/battle-service";
import type { BattleTodayResponse, BattleSettleResponse } from "../types/api";

export async function getBattleToday(): Promise<BattleTodayResponse> {
  return getTodayBattle(readSave());
}

export async function settleBattle(payload: {
  rounds: Array<{ phonemeId: number; correct: boolean }>;
  damageDealt: number;
}): Promise<BattleSettleResponse> {
  return updateSave((save) => settleBattleRound(save, payload.rounds, payload.damageDealt));
}
