import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";

export default async function profileRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // PUT /api/profile — update nickname and/or avatar
  fastify.put<{ Body: { nickname?: string; avatar?: string } }>(
    "/",
    async (request, reply) => {
      const { nickname, avatar } = request.body;
      const userId = request.userId;

      // At least one field required
      if (!nickname && !avatar) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "nickname or avatar required" },
        });
      }

      // Check nickname uniqueness if changing
      if (nickname) {
        const existing = await prisma.user.findFirst({
          where: { nickname, id: { not: userId } },
        });
        if (existing) {
          return reply.status(409).send({
            error: { code: "CONFLICT", message: "Nickname already taken" },
          });
        }
      }

      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(nickname !== undefined && { nickname }),
          ...(avatar !== undefined && { avatar }),
        },
        select: { id: true, nickname: true, avatar: true },
      });

      return reply.send({ user: updated });
    },
  );

  // DELETE /api/profile/data — clear all learning data
  fastify.delete("/data", async (request, reply) => {
    const userId = request.userId;

    await prisma.$transaction([
      prisma.practiceRecord.deleteMany({ where: { userId } }),
      prisma.learningProgress.deleteMany({ where: { userId } }),
    ]);

    return reply.send({ ok: true });
  });
}
