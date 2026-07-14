import { api } from "./client";
import type { BattleTodayResponse, BattleSettleResponse } from "../types/api";

export function getBattleToday(): Promise<BattleTodayResponse> {
  return api.get("/battle/today");
}

export function settleBattle(payload: {
  rounds: Array<{ phonemeId: number; correct: boolean }>;
  damageDealt: number;
}): Promise<BattleSettleResponse> {
  return api.post("/battle/settle", payload);
}
