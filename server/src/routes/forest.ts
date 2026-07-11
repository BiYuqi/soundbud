import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";
import { heroLevelInfo, heroMaxHp, unlockedSkills } from "../services/game/hero.js";
import { REGIONS } from "../services/game/regions.js";

/**
 * GET /api/forest — 据点/勇者状态（原「森林」语义 remap）。
 * 返回勇者等级/经验/HP、材料余额、已攻克发音怪列表。
 * （据点建造预览 UserBuild 属 G7，此处暂不返回。）
 */
export default async function forestRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  fastify.get("/", async (request, reply) => {
    const userId = request.userId;
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { forestLevel: true, forestXP: true, starEnergy: true },
    });

    const info = heroLevelInfo(user.forestXP);

    // 已攻克的发音怪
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
            monsterSprite: true,
            region: true,
          },
        },
      },
    });

    const monsters = userPhonemes.map((up) => ({
      phonemeId: up.phoneme.id,
      symbol: up.phoneme.symbol,
      type: up.phoneme.type,
      spriteName: up.phoneme.spriteName,
      spriteEmoji: up.phoneme.spriteEmoji,
      spriteIntro: up.phoneme.spriteIntro,
      monsterSprite: up.phoneme.monsterSprite,
      region: up.phoneme.region,
      mastery: up.mastery,
      masteryLevel: up.masteryLevel,
      battleCount: up.battleCount,
      soundBlocks: up.soundBlocks,
      tamed: up.tamed,
    }));

    return reply.send({
      hero: {
        level: info.level,
        xp: user.forestXP,
        xpIntoLevel: info.xpIntoLevel,
        xpToNextLevel: info.xpToNextLevel,
        maxHp: heroMaxHp(info.level),
        skills: unlockedSkills(info.level).map((s) => ({
          key: s.key,
          name: s.name,
          effect: s.effect,
          description: s.description,
        })),
      },
      materials: user.starEnergy,
      conqueredCount: monsters.length,
      totalMonsters: 48,
      monsters,
      regions: REGIONS.map((r) => ({
        key: r.key,
        order: r.order,
        unlockAtConquered: r.unlockAtConquered,
        unlocked: monsters.length >= r.unlockAtConquered,
      })),
    });
  });
}
