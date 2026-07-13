import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { catchGame } from "../services/game/index.js";
import type { CatchTier } from "../services/game/catch.js";

export default async function catchRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // POST /api/catch/result — 捕捉/再遇结算（音块/掌握度/收藏状态）
  fastify.post<{
    Body: {
      phonemeId?: number;
      tier?: CatchTier;
      correct?: boolean;
      isFirstCatch?: boolean;
      fastAnswer?: boolean; // S11: 倒计时剩余 >50% 时答对
    };
  }>("/result", async (request, reply) => {
    const { phonemeId, tier, correct, isFirstCatch, fastAnswer } = request.body;

    if (
      typeof phonemeId !== "number" ||
      typeof correct !== "boolean" ||
      (tier !== 1 && tier !== 2 && tier !== 3) ||
      (fastAnswer !== undefined && typeof fastAnswer !== "boolean")
    ) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "phonemeId, correct, tier(1|2|3) are required",
        },
      });
    }

    const result = await catchGame.settleCatch(request.userId, {
      phonemeId,
      tier,
      correct,
      isFirstCatch,
      fastAnswer,
    });

    if (!result) {
      return reply.status(404).send({
        error: { code: "NOT_FOUND", message: "发音怪不存在" },
      });
    }

    return reply.send(result);
  });

  // POST /api/catch/tame — 驯服仪式完成结算（预留，S4 调用）
  fastify.post<{ Body: { phonemeId?: number } }>("/tame", async (request, reply) => {
    const { phonemeId } = request.body;

    if (typeof phonemeId !== "number") {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "phonemeId is required" },
      });
    }

    const result = await catchGame.settleTame(request.userId, phonemeId);

    if (!result) {
      return reply.status(400).send({
        error: { code: "NOT_TAMEABLE", message: "该发音怪尚未被捕获" },
      });
    }

    return reply.send(result);
  });
}
