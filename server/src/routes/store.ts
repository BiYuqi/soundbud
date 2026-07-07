import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";
import { store, starEnergy } from "../services/game/index.js";

export default async function storeRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/store — 商店物品列表
  fastify.get("/", async (request, reply) => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: request.userId },
      select: { forestLevel: true, starEnergy: true },
    });

    const items = await store.getStoreItems(user.forestLevel);
    return reply.send({
      items,
      starEnergy: user.starEnergy,
      forestLevel: user.forestLevel,
    });
  });

  // POST /api/store/buy — 购买物品
  fastify.post<{ Body: { itemKey: string } }>("/buy", async (request, reply) => {
    const { itemKey } = request.body;

    if (!itemKey) {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "itemKey is required" },
      });
    }

    const result = await starEnergy.buyItem(request.userId, itemKey);
    if (!result.success) {
      return reply.status(400).send({
        error: { code: "PURCHASE_FAILED", message: result.message },
      });
    }

    return reply.send(result);
  });

  // POST /api/store/open-chest — 开宝箱
  fastify.post<{ Body: { chestKey: string } }>("/open-chest", async (request, reply) => {
    const { chestKey } = request.body;

    if (!chestKey) {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "chestKey is required" },
      });
    }

    const result = await store.openChest(request.userId, chestKey);
    if (!result.success) {
      return reply.status(400).send({
        error: { code: "CHEST_FAILED", message: result.message },
      });
    }

    return reply.send(result);
  });
}
