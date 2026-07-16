// =====================================================================
// 家园岛 API（S5）—— S18 起合成台/小客人订单退役,只保留音块余额查询。
// 世界成长(驯服→代表物)见 S20。
// =====================================================================
import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { soundBlocksGame } from "../services/game/index.js";

export default async function baseRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/base — 家园岛页数据（当前只有音块余额；S20 起会加世界成长数据）
  fastify.get("/", async (request, reply) => {
    const soundBlocks = await soundBlocksGame.getSoundBlockBalances(request.userId);
    return reply.send({ soundBlocks });
  });
}
