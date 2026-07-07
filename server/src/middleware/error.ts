import type { FastifyError, FastifyRequest, FastifyReply } from "fastify";

export function errorHandler(
  error: FastifyError,
  _request: FastifyRequest,
  reply: FastifyReply,
): void {
  console.error("[Error]", error.message);
  reply.status(500).send({
    error: { code: "INTERNAL_ERROR", message: error.message || "Something went wrong" },
  });
}
