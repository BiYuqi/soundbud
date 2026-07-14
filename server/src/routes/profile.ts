import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";
import { achievement } from "../services/game/index.js";

export default async function profileRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/profile/summary — profile 页一屏所需的 v2 聚合数据（S16）
  fastify.get("/summary", async (request, reply) => {
    const userId = request.userId;

    const [soundBlocksAgg, codexCollected, codexTotal, baseBuilds, battleAgg, achievements] =
      await Promise.all([
        // 音块总量：跟 base 页 SoundBlockBackpack 的 total 是同一个口径（各音标 soundBlocks 求和），
        // 不是 User.starEnergy（那是森林商店用的另一套「星星能量」货币，两者不能混用）
        prisma.userPhoneme.aggregate({ where: { userId }, _sum: { soundBlocks: true } }),
        prisma.userPhoneme.count({ where: { userId, isCollected: true } }),
        prisma.phoneme.count(),
        prisma.userBuild.count({ where: { userId } }),
        prisma.userBossState.aggregate({ where: { userId }, _sum: { victories: true } }),
        achievement.getAchievements(userId),
      ]);

    return reply.send({
      soundBlocks: soundBlocksAgg._sum.soundBlocks ?? 0,
      codex: { collected: codexCollected, total: codexTotal },
      base: { builds: baseBuilds },
      battle: { victories: battleAgg._sum.victories ?? 0 },
      achievements: { unlocked: achievements.unlockedCount, total: achievements.total },
    });
  });

  // PUT /api/profile — update nickname, avatar, and/or autoJumpToNext
  fastify.put<{ Body: { nickname?: string; avatar?: string; autoJumpToNext?: boolean } }>(
    "/",
    async (request, reply) => {
      const { nickname, avatar, autoJumpToNext } = request.body;
      const userId = request.userId;

      // At least one field required
      if (nickname === undefined && avatar === undefined && autoJumpToNext === undefined) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "nickname, avatar, or autoJumpToNext required" },
        });
      }

      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(nickname !== undefined && { nickname }),
          ...(avatar !== undefined && { avatar }),
          ...(autoJumpToNext !== undefined && { autoJumpToNext }),
        },
        select: { id: true, username: true, nickname: true, avatar: true, autoJumpToNext: true },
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
