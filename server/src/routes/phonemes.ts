import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { getAllPhonemes, getPhonemeById } from "../services/phoneme.js";
import { authHook } from "../middleware/auth.js";

export default async function phonemeRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/phonemes
  fastify.get(
    "/",
    async (
      request: FastifyRequest<{ Querystring: { type?: string; subtype?: string } }>,
      reply: FastifyReply,
    ) => {
      const type = request.query.type;
      const subtype = request.query.subtype;

      const phonemes = await getAllPhonemes(request.userId, { type, subtype });
      return reply.send({ phonemes });
    },
  );

  // GET /api/phonemes/:id
  fastify.get(
    "/:id",
    async (
      request: FastifyRequest<{ Params: { id: string } }>,
      reply: FastifyReply,
    ) => {
      const id = Number(request.params.id);
      if (Number.isNaN(id)) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "Invalid phoneme id" },
        });
      }

      const phoneme = await getPhonemeById(id, request.userId);
      if (!phoneme) {
        return reply.status(404).send({
          error: { code: "NOT_FOUND", message: "Phoneme not found" },
        });
      }

      return reply.send({ phoneme });
    },
  );
}
