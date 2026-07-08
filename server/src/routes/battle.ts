import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { battle } from "../services/game/index.js";

export default async function battleRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // POST /api/battle/result — 战斗结算（攻克/掌握度/经验/掉落/升级/成就）
  fastify.post<{
    Body: {
      phonemeId?: number;
      won?: boolean;
      correctCount?: number;
      totalQuestions?: number;
      maxCombo?: number;
    };
  }>("/result", async (request, reply) => {
    const { phonemeId, won, correctCount, totalQuestions, maxCombo } = request.body;

    if (
      typeof phonemeId !== "number" ||
      typeof won !== "boolean" ||
      typeof correctCount !== "number" ||
      typeof totalQuestions !== "number"
    ) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "phonemeId, won, correctCount, totalQuestions are required",
        },
      });
    }

    const result = await battle.settleBattle(request.userId, {
      phonemeId,
      won,
      correctCount,
      totalQuestions,
      maxCombo,
    });

    if (!result) {
      return reply.status(404).send({
        error: { code: "NOT_FOUND", message: "发音怪不存在" },
      });
    }

    return reply.send(result);
  });
}
