// =====================================================================
// 海盗湾 Boss 战 API（S14.2）—— GET 今日 Boss 状态、POST 回合结算。
// 判定/结算逻辑全部在 services/game/battle.ts；这里只做参数校验 + HTTP 状态映射。
// =====================================================================
import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { battleGame } from "../services/game/index.js";
import type { BattleRoundInput } from "../services/game/battle.js";

export default async function battleRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/battle/today — 今日 Boss 血量/军团/出题池
  fastify.get("/today", async (request, reply) => {
    const result = await battleGame.getTodayBattle(request.userId);
    return reply.send(result);
  });

  // POST /api/battle/settle — 回合结算（服务端重算奖励，不信客户端金额）
  fastify.post<{
    Body: { rounds?: BattleRoundInput[]; damageDealt?: number };
  }>("/settle", async (request, reply) => {
    const { rounds, damageDealt } = request.body;

    if (
      !Array.isArray(rounds) ||
      !rounds.every(
        (r) =>
          r &&
          typeof r === "object" &&
          typeof r.phonemeId === "number" &&
          typeof r.correct === "boolean",
      ) ||
      typeof damageDealt !== "number"
    ) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "rounds ({phonemeId, correct}[]) and damageDealt (number) are required",
        },
      });
    }

    const result = await battleGame.settleBattleRound(request.userId, rounds, damageDealt);
    return reply.send(result);
  });
}
