import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { dailyQuest } from "../services/game/index.js";

export default async function dailyQuestsRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/daily-quests — 今日任务 + 进度
  fastify.get("/", async (request, reply) => {
    const result = await dailyQuest.getDailyQuests(request.userId);
    return reply.send(result);
  });
}
