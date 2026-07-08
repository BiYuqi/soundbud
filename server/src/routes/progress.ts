import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { getAllProgress, getPhonemeProgress, upsertProgress } from "../services/progress.js";
import {
  starEnergy,
  dailyQuest,
  achievement,
} from "../services/game/index.js";
import prisma from "../db.js";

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

  // PUT /api/progress/:phonemeId — 增强：双写 UserPhoneme + 发放能量 + 检查成就
  fastify.put<{ Params: { phonemeId: string }; Body: { status?: string; mastery?: number } }>(
    "/:phonemeId",
    async (request, reply) => {
      const userId = request.userId;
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

      // 1. 更新 LearningProgress（保持向后兼容）
      const result = await upsertProgress(userId, phonemeId, { status, mastery });

      // 2. 更新/创建 UserPhoneme（游戏层）
      const existingUP = await prisma.userPhoneme.findUnique({
        where: { userId_phonemeId: { userId, phonemeId } },
      });

      const isFirstLearn = !existingUP || existingUP.learnCount === 0;

      const userPhoneme = await prisma.userPhoneme.upsert({
        where: { userId_phonemeId: { userId, phonemeId } },
        create: {
          userId,
          phonemeId,
          learnCount: 1,
          mastery: mastery ?? 0,
          isCollected: true,
        },
        update: {
          learnCount: { increment: 1 },
          mastery: mastery ?? undefined,
          isCollected: true,
        },
      });

      // 3. 发放能量
      const energyResults: Array<{ source: string; earned: number }> = [];

      // 首次发现
      if (isFirstLearn) {
        const discoveryReward = await starEnergy.firstDiscovery(userId, phonemeId);
        if (discoveryReward) {
          energyResults.push({ source: "first_discovery", earned: discoveryReward.earned });
        }
      }

      // 每日学习奖励
      const dailyReward = await starEnergy.dailyLearnReward(userId, phonemeId);
      if (dailyReward) {
        energyResults.push({ source: "daily_learn", earned: dailyReward.earned });
      }

      // 4. 更新每日任务 (learn_3, collect_10)
      await dailyQuest.onLearnPhoneme(userId);
      const totalEnergy = energyResults.reduce((s, e) => s + e.earned, 0);
      if (totalEnergy > 0) {
        await dailyQuest.onCollectStar(userId);
      }

      // 5. 检查成就
      let achievementResults: Array<{ key: string; name: string; reward: number }> = [];
      const achResult = await achievement.checkAchievements(userId);
      achievementResults = achResult.unlocked;

      // 发放成就奖励
      if (achResult.totalReward > 0) {
        await starEnergy.achievementReward(userId, achResult.totalReward);
      }

      return reply.send({
        ...result,
        userPhoneme: {
          learnCount: userPhoneme.learnCount,
          mastery: userPhoneme.mastery,
          isCollected: userPhoneme.isCollected,
          masteryLevel: userPhoneme.masteryLevel,
          battleCount: userPhoneme.battleCount,
        },
        energy: energyResults,
        newAchievements: achievementResults,
      });
    },
  );
}
