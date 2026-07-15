import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import prisma from "../db.js";
import { authHook } from "../middleware/auth.js";
import { isMvpRecipe } from "../services/game/recipes.js";

export default async function wordRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/words
  fastify.get(
    "/",
    async (
      request: FastifyRequest<{ Querystring: { phonemeId?: string } }>,
      reply: FastifyReply,
    ) => {
      const phonemeIdParam = request.query.phonemeId;
      const phonemeId = phonemeIdParam ? Number(phonemeIdParam) : undefined;

      const where = phonemeId ? { phonemeLinks: { some: { phonemeId } } } : {};

      const words = await prisma.word.findMany({
        where,
        include: {
          phonemeLinks: {
            include: {
              phoneme: { select: { id: true, symbol: true } },
            },
            orderBy: { position: "asc" },
          },
        },
        orderBy: { word: "asc" },
      });

      const result = words.map((w) => ({
        id: w.id,
        word: w.word,
        meaning: w.meaning,
        phonetic: w.phonetic,
        image: w.image,
        audioUrl: w.audio,
        isMvpRecipe: isMvpRecipe(w.word),
        phonemes: w.phonemeLinks.map((link) => ({
          id: link.phoneme.id,
          symbol: link.phoneme.symbol,
          position: link.position,
        })),
      }));

      return reply.send({ words: result });
    },
  );

  // GET /api/words/:id
  fastify.get(
    "/:id",
    async (
      request: FastifyRequest<{ Params: { id: string } }>,
      reply: FastifyReply,
    ) => {
      const id = Number(request.params.id);
      if (Number.isNaN(id)) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "Invalid word id" },
        });
      }

      const word = await prisma.word.findUnique({
        where: { id },
        include: {
          phonemeLinks: {
            include: {
              phoneme: {
                include: { audio: { take: 1, select: { audioUrl: true } } },
              },
            },
            orderBy: { position: "asc" },
          },
        },
      });

      if (!word) {
        return reply.status(404).send({
          error: { code: "NOT_FOUND", message: "Word not found" },
        });
      }

      // Build phoneme breakdown (letter-phoneme mapping per position)
      const phonemeBreakdown = word.phonemeLinks.map((link) => ({
        letter: word.word[link.position] ?? "",
        phoneme: link.phoneme.symbol,
        phonemeId: link.phoneme.id,
        audioUrl: link.phoneme.audio[0]?.audioUrl ?? null,
      }));

      // Find minimal pairs: other words sharing any phoneme with this word
      const phonemeIds = word.phonemeLinks.map((l) => l.phonemeId);
      const relatedWords = await prisma.word.findMany({
        where: {
          id: { not: word.id },
          phonemeLinks: { some: { phonemeId: { in: phonemeIds } } },
        },
        include: {
          phonemeLinks: {
            include: { phoneme: { select: { id: true, symbol: true } } },
            orderBy: { position: "asc" },
          },
        },
        take: 10,
      });

      const minimalPairs = relatedWords.map((rw) => {
        const commonLink = rw.phonemeLinks.find((l) => phonemeIds.includes(l.phonemeId));
        return {
          id: rw.id,
          word: rw.word,
          meaning: rw.meaning,
          phoneme: commonLink?.phoneme.symbol ?? null,
          phonetic: rw.phonetic ?? null,
          audioUrl: rw.audio ?? null,
        };
      });

      return reply.send({
        word: {
          id: word.id,
          word: word.word,
          meaning: word.meaning,
          phonetic: word.phonetic,
          image: word.image,
          audioUrl: word.audio,
          isMvpRecipe: isMvpRecipe(word.word),
          phonemeBreakdown,
          minimalPairs,
        },
      });
    },
  );
}
