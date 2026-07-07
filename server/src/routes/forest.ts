import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";
import { getForestStage } from "../services/game/constants.js";

export default async function forestRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/forest — 森林状态
  fastify.get("/", async (request, reply) => {
    const userId = request.userId;
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        forestLevel: true,
        forestXP: true,
        starEnergy: true,
      },
    });

    const stage = getForestStage(user.forestLevel);

    // 已收集的精灵
    const userPhonemes = await prisma.userPhoneme.findMany({
      where: { userId, isCollected: true },
      include: {
        phoneme: {
          select: {
            id: true,
            symbol: true,
            type: true,
            spriteName: true,
            spriteEmoji: true,
            spriteIntro: true,
            region: true,
          },
        },
      },
    });

    const sprites = userPhonemes.map((up) => ({
      phonemeId: up.phoneme.id,
      symbol: up.phoneme.symbol,
      type: up.phoneme.type,
      spriteName: up.phoneme.spriteName,
      spriteEmoji: up.phoneme.spriteEmoji,
      spriteIntro: up.phoneme.spriteIntro,
      region: up.phoneme.region,
      spriteLevel: up.spriteLevel,
      fedCount: up.fedCount,
    }));

    return reply.send({
      forestLevel: user.forestLevel,
      forestXP: user.forestXP,
      starEnergy: user.starEnergy,
      currentStage: {
        name: stage.name,
        visual: stage.visual,
      },
      collectedCount: sprites.length,
      totalPhonemes: 48,
      sprites,
    });
  });
}
