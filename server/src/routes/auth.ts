import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import prisma from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

interface AuthBody {
  nickname?: string;
  password?: string;
}

export default async function authRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /api/auth/register
  fastify.post(
    "/register",
    async (request: FastifyRequest<{ Body: AuthBody }>, reply: FastifyReply) => {
      const { nickname, password } = request.body;

      if (!nickname || !password) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "nickname and password are required" },
        });
      }

      if (typeof nickname !== "string" || nickname.trim().length === 0) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "nickname must be a non-empty string" },
        });
      }

      if (typeof password !== "string" || password.length < 6) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "password must be at least 6 characters" },
        });
      }

      const existing = await prisma.user.findUnique({ where: { nickname } });
      if (existing) {
        return reply.status(409).send({
          error: { code: "VALIDATION_ERROR", message: "nickname already taken" },
        });
      }

      const hashedPassword = await bcrypt.hash(password, config.bcryptRounds);
      const user = await prisma.user.create({
        data: { nickname, password: hashedPassword },
        select: { id: true, nickname: true, avatar: true },
      });

      const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: "7d" });

      return reply.status(201).send({ user, token });
    },
  );

  // POST /api/auth/login
  fastify.post(
    "/login",
    async (request: FastifyRequest<{ Body: AuthBody }>, reply: FastifyReply) => {
      const { nickname, password } = request.body;

      if (!nickname || !password) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "nickname and password are required" },
        });
      }

      const user = await prisma.user.findUnique({ where: { nickname } });
      if (!user) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "Invalid nickname or password" },
        });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "Invalid nickname or password" },
        });
      }

      const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: "7d" });

      return reply.send({
        user: { id: user.id, nickname: user.nickname, avatar: user.avatar },
        token,
      });
    },
  );
}
