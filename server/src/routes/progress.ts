import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { getAllProgress, getPhonemeProgress, upsertProgress } from "../services/progress.js";

export default async function progressRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/progress
  fastify.get("/", async (request, reply) => {
    const result = await getAllProgress(request.userId);
    return reply.send(result);
  });

  // GET /api/progress/:phonemeId
  fastify.get<{ Params: { phonemeId: string } }>("/:phonemeId", async (request, reply) => {
    const phonemeId = Number(request.params.phonemeId);
    if (Number.isNaN(phonemeId)) {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "Invalid phoneme id" },
      });
    }

    const progress = await getPhonemeProgress(request.userId, phonemeId);
    if (!progress) {
      return reply.status(404).send({
        error: { code: "NOT_FOUND", message: "Progress not found for this phoneme" },
      });
    }

    return reply.send({ progress });
  });

  // PUT /api/progress/:phonemeId
  fastify.put<{ Params: { phonemeId: string }; Body: { status?: string; mastery?: number } }>(
    "/:phonemeId",
    async (request, reply) => {
      const phonemeId = Number(request.params.phonemeId);
      if (Number.isNaN(phonemeId)) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "Invalid phoneme id" },
        });
      }

      const { status, mastery } = request.body;

      if (mastery !== undefined && (mastery < 0 || mastery > 100)) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "mastery must be between 0 and 100" },
        });
      }

      const result = await upsertProgress(request.userId, phonemeId, { status, mastery });
      return reply.send(result);
    },
  );
}
