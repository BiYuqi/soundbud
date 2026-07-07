import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { achievement } from "../services/game/index.js";

export default async function achievementRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/achievements — 成就列表 + 解锁状态
  fastify.get("/", async (request, reply) => {
    const result = await achievement.getAchievements(request.userId);
    return reply.send(result);
  });
}
