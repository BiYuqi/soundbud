import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import prisma from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

interface AuthBody {
  username?: string;
  password?: string;
  nickname?: string;
}

export default async function authRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /api/auth/register
  fastify.post(
    "/register",
    async (request: FastifyRequest<{ Body: AuthBody }>, reply: FastifyReply) => {
      const { username, password, nickname } = request.body;

      if (!username || !password) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "username and password are required" },
        });
      }

      if (typeof username !== "string" || username.trim().length === 0) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "username must be a non-empty string" },
        });
      }

      if (typeof password !== "string" || password.length < 6) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "password must be at least 6 characters" },
        });
      }

      const existing = await prisma.user.findUnique({ where: { username } });
      if (existing) {
        return reply.status(409).send({
          error: { code: "VALIDATION_ERROR", message: "username already taken" },
        });
      }

      const hashedPassword = await bcrypt.hash(password, config.bcryptRounds);
      const displayName = (nickname && typeof nickname === "string" && nickname.trim())
        ? nickname.trim()
        : username.trim();
      const user = await prisma.user.create({
        data: { username: username.trim(), nickname: displayName, password: hashedPassword },
        select: { id: true, username: true, nickname: true, avatar: true, autoJumpToNext: true },
      });

      const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: "7d" });

      return reply.status(201).send({ user, token });
    },
  );

  // POST /api/auth/login
  fastify.post(
    "/login",
    async (request: FastifyRequest<{ Body: AuthBody }>, reply: FastifyReply) => {
      const { username, password } = request.body;

      if (!username || !password) {
        return reply.status(400).send({
          error: { code: "VALIDATION_ERROR", message: "username and password are required" },
        });
      }

      const user = await prisma.user.findUnique({ where: { username } });
      if (!user) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "Invalid username or password" },
        });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "Invalid username or password" },
        });
      }

      const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: "7d" });

      return reply.send({
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          avatar: user.avatar,
          autoJumpToNext: user.autoJumpToNext,
        },
        token,
      });
    },
  );
}
