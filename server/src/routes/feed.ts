import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { starEnergy } from "../services/game/index.js";

export default async function feedRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // PUT /api/feed/:phonemeId — 喂精灵
  fastify.put<{ Params: { phonemeId: string } }>(
    "/:phonemeId",
    async (request, reply) => {
      const phonemeId = Number(request.params.phonemeId);
      if (Number.isNaN(phonemeId)) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "Invalid phoneme id" },
        });
      }

      const result = await starEnergy.feedSprite(request.userId, phonemeId);
      if (!result) {
        return reply.status(404).send({
          error: { code: "NOT_FOUND", message: "精灵不存在" },
        });
      }

      if (!result.success) {
        return reply.status(400).send({
          error: { code: "FEED_FAILED", message: result.message },
        });
      }

      return reply.send(result);
    },
  );
}
