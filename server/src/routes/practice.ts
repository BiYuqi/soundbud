import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import { generateQuestions, submitAnswers } from "../services/practice.js";

export default async function practiceRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // POST /api/practice/generate
  fastify.post<{ Body: { type?: string; count?: number; phonemeIds?: number[] } }>(
    "/generate",
    async (request, reply) => {
      const { type, count, phonemeIds } = request.body;

      if (!type || count === undefined || count === null) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "type and count are required" },
        });
      }

      const validTypes = ["listen", "match", "spell", "minimal"];
      if (!validTypes.includes(type)) {
        return reply.status(400).send({
          error: {
            code: "VALIDATION_ERROR",
            message: `Invalid type. Must be one of: ${validTypes.join(", ")}`,
          },
        });
      }

      try {
        const questions = await generateQuestions({ type, count, phonemeIds });
        return reply.send({ questions });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to generate questions";
        return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message } });
      }
    },
  );

  // POST /api/practice/submit
  fastify.post<{
    Body: {
      type?: string;
      answers?: Array<{
        questionId: string;
        selectedId: string;
        correct: boolean;
        timeMs: number;
      }>;
    };
  }>("/submit", async (request, reply) => {
    const { type, answers } = request.body;

    if (!type || !answers || !Array.isArray(answers)) {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "type and answers are required" },
      });
    }

    try {
      const result = await submitAnswers(request.userId, { type, answers });
      return reply.send(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to submit answers";
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message } });
    }
  });
}
