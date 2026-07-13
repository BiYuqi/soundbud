import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";
import { getSpeechEvaluator, mapStars, generateComment } from "../services/speech/index.js";
import { transcodeToPcm16kMono } from "../services/speech/transcode.js";

export default async function speechRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // POST /api/speech/evaluate — 跟读评测（S12）。
  // 隐私铁律：录音 Buffer 只存活在本次请求处理期间，绝不写盘、不入库、不进日志。
  fastify.post("/evaluate", async (request, reply) => {
    const data = await request.file();
    if (!data) {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "audio file is required" },
      });
    }

    const phonemeIdField = data.fields["phonemeId"];
    const rawPhonemeId =
      phonemeIdField && !Array.isArray(phonemeIdField) && phonemeIdField.type === "field"
        ? phonemeIdField.value
        : undefined;
    const phonemeId = typeof rawPhonemeId === "string" ? Number(rawPhonemeId) : NaN;

    if (!Number.isInteger(phonemeId) || phonemeId <= 0) {
      await data.toBuffer().catch(() => undefined); // 排空文件流以正常关闭连接
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "phonemeId must be a positive integer" },
      });
    }

    const [phoneme, links] = await Promise.all([
      prisma.phoneme.findUnique({ where: { id: phonemeId }, select: { symbol: true } }),
      prisma.wordPhoneme.findMany({
        where: { phonemeId },
        orderBy: { position: "asc" },
        take: 1,
        include: { word: true },
      }),
    ]);

    const word = links[0]?.word;
    if (!phoneme || !word) {
      await data.toBuffer().catch(() => undefined);
      return reply.status(404).send({
        error: { code: "NOT_FOUND", message: "phoneme not found or has no example words" },
      });
    }

    const evaluator = getSpeechEvaluator();
    if (!evaluator) {
      // 未配置 provider：仍需排空文件流以正常关闭连接，但绝不落盘/入库/打日志。
      await data.toBuffer().catch(() => undefined);
      return reply.send({ available: false });
    }

    let buffer: Buffer;
    try {
      buffer = await data.toBuffer();
    } catch (err) {
      request.log.error(err, "speech evaluate: failed to read audio stream");
      return reply.send({ available: false });
    }

    let pcm: Buffer;
    try {
      // 浏览器 MediaRecorder 产出 webm/opus，两家服务商都要求 16k mono 16bit raw PCM，
      // 这里先转码再交给 evaluator，转码同样只走内存 pipe，不落盘。
      pcm = await transcodeToPcm16kMono(buffer);
    } catch (err) {
      request.log.error(err, "speech evaluate: transcode failed");
      return reply.send({ available: false });
    }

    try {
      const result = await evaluator.evaluate({ audio: pcm, refText: word.word });
      const score = result.phonemeScore ?? result.overall;
      const stars = mapStars(score);
      const comment = await generateComment(word.word, phoneme.symbol, score, stars);

      return reply.send({
        available: true,
        overall: result.overall,
        phonemeScore: result.phonemeScore,
        stars,
        comment,
        word: word.word,
      });
    } catch (err) {
      // 网络失败/签名错误/服务商故障都在这里兜底：绝不向儿童端界面暴露 500，静默降级。
      request.log.error(err, "speech evaluate: provider call failed");
      return reply.send({ available: false });
    }
  });
}
