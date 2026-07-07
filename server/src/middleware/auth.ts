import type { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

declare module "fastify" {
  interface FastifyRequest {
    userId: number;
  }
}

export async function authHook(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return reply.status(401).send({
      error: { code: "UNAUTHORIZED", message: "Missing or invalid token" },
    });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret) as { userId: number };
    request.userId = payload.userId;
  } catch {
    return reply.status(401).send({
      error: { code: "UNAUTHORIZED", message: "Invalid or expired token" },
    });
  }
}
