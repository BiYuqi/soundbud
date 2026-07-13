// =====================================================================
// 家园岛 + 合成台 API（S5）—— GET 岛屿数据、POST 合成、PATCH 移动、DELETE 收回。
// 判定/结算逻辑全部在 services/game/forge.ts；这里只做参数校验 + HTTP 状态映射。
// =====================================================================
import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { forgeGame, orderGame } from "../services/game/index.js";

export default async function baseRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/base — 家园岛页数据（音块背包 + 配方册 + 已摆放实体 + 当日小客人订单）
  fastify.get("/", async (request, reply) => {
    const [data, order] = await Promise.all([
      forgeGame.getBaseData(request.userId),
      orderGame.getOrCreateTodayOrder(request.userId),
    ]);
    return reply.send({ ...data, order });
  });

  // POST /api/base/order/deliver — 交付当日小客人订单（发货的是复制品，实体不离岛）
  fastify.post("/order/deliver", async (request, reply) => {
    const result = await orderGame.deliverOrder(request.userId);
    return reply.send(result);
  });

  // POST /api/base/forge — 合成一次尝试（前端已即时判一次，这里是后端复核 + 扣款）
  fastify.post<{
    Body: { wordId?: number; attemptedPhonemeIds?: number[]; gridX?: number; gridY?: number };
  }>("/forge", async (request, reply) => {
    const { wordId, attemptedPhonemeIds, gridX, gridY } = request.body;

    if (
      typeof wordId !== "number" ||
      !Array.isArray(attemptedPhonemeIds) ||
      !attemptedPhonemeIds.every((id) => typeof id === "number") ||
      typeof gridX !== "number" ||
      typeof gridY !== "number"
    ) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "wordId, attemptedPhonemeIds, gridX, gridY are required",
        },
      });
    }

    const result = await forgeGame.attemptForge(request.userId, wordId, attemptedPhonemeIds, gridX, gridY);
    // 合成失败是正常游戏流程分支（拼错顺序 / 音块不够 / 格子被占），不是 HTTP 错误，
    // 统一 200 + body.ok 区分，参照 catch.ts settleCatch 对失败结果的处理方式。
    return reply.send(result);
  });

  // PATCH /api/base/builds/:id — 移动实体（两步点击式：选中 → 点空格子）
  fastify.patch<{ Params: { id: string }; Body: { gridX?: number; gridY?: number } }>(
    "/builds/:id",
    async (request, reply) => {
      const buildId = Number(request.params.id);
      const { gridX, gridY } = request.body;

      if (Number.isNaN(buildId) || typeof gridX !== "number" || typeof gridY !== "number") {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "gridX, gridY are required" },
        });
      }

      const result = await forgeGame.moveBuild(request.userId, buildId, gridX, gridY);
      if (!result.ok && result.reason === "not_found") {
        return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Build not found" } });
      }
      if (!result.ok && result.reason === "forbidden") {
        return reply.status(403).send({ error: { code: "FORBIDDEN", message: "Not your build" } });
      }
      return reply.send(result);
    },
  );

  // DELETE /api/base/builds/:id — 收回（退一半音块，凑不满 2 个的音标不退）
  fastify.delete<{ Params: { id: string } }>("/builds/:id", async (request, reply) => {
    const buildId = Number(request.params.id);
    if (Number.isNaN(buildId)) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid build id" } });
    }

    const result = await forgeGame.recallBuild(request.userId, buildId);
    if (!result.ok && result.reason === "not_found") {
      return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Build not found" } });
    }
    if (!result.ok && result.reason === "forbidden") {
      return reply.status(403).send({ error: { code: "FORBIDDEN", message: "Not your build" } });
    }
    return reply.send(result);
  });
}
