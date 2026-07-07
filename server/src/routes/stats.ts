import type { FastifyInstance } from "fastify";
import { authHook } from "../middleware/auth.js";
import prisma from "../db.js";

export default async function statsRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.addHook("preHandler", authHook);

  // GET /api/stats
  fastify.get("/", async (request, reply) => {
    const userId = request.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Today's activity
    const todayStart = today;

    const [todayPhonemesLearned, todayPracticeCount, practiceDates] = await Promise.all([
      prisma.learningProgress.count({
        where: { userId, status: "completed", updatedAt: { gte: todayStart } },
      }),
      prisma.practiceRecord.count({
        where: { userId, createdAt: { gte: todayStart } },
      }),
      prisma.practiceRecord.findMany({
        where: { userId },
        select: { createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 365,
      }),
    ]);

    // Streak: count consecutive days with at least 1 practice, starting from the
    // most recent day (today if there's activity, otherwise yesterday).
    const activeDays = new Set<string>();
    for (const p of practiceDates) {
      activeDays.add(p.createdAt.toISOString().slice(0, 10));
    }

    let streak = 0;
    // If today has no activity, start checking from yesterday
    const todayKey = today.toISOString().slice(0, 10);
    const check = new Date(today);
    if (!activeDays.has(todayKey)) {
      check.setDate(check.getDate() - 1);
    }
    while (true) {
      const key = check.toISOString().slice(0, 10);
      if (activeDays.has(key)) {
        streak++;
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }

    // Progress breakdown by vowel / consonant / overall
    const [vowelTotal, vowelCompleted, consonantTotal, consonantCompleted] = await Promise.all([
      prisma.phoneme.count({ where: { type: "vowel" } }),
      prisma.learningProgress.count({
        where: { userId, status: "completed", phoneme: { type: "vowel" } },
      }),
      prisma.phoneme.count({ where: { type: "consonant" } }),
      prisma.learningProgress.count({
        where: { userId, status: "completed", phoneme: { type: "consonant" } },
      }),
    ]);

    const overallTotal = vowelTotal + consonantTotal;
    const overallCompleted = vowelCompleted + consonantCompleted;

    // Recent mistakes: parse PracticeRecord.mistakes JSON, aggregate by phonemeId
    const recentRecords = await prisma.practiceRecord.findMany({
      where: { userId, mistakes: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    // Collect all phonemeIds referenced in mistakes
    const phonemeIdsInMistakes = new Set<number>();
    const mistakeAgg: Array<{ phonemeId: number; lastError: Date }> = [];

    for (const record of recentRecords) {
      if (!record.mistakes) continue;
      try {
        const parsed = JSON.parse(record.mistakes) as Array<{
          phonemeId?: number;
          correctAnswer?: string;
          yourAnswer?: string;
        }>;
        for (const m of parsed) {
          if (m.phonemeId) {
            phonemeIdsInMistakes.add(m.phonemeId);
            mistakeAgg.push({ phonemeId: m.phonemeId, lastError: record.createdAt });
          }
        }
      } catch {
        // Skip malformed JSON
      }
    }

    // Batch-fetch all referenced phoneme symbols
    const phonemeMap = new Map<number, string>();
    if (phonemeIdsInMistakes.size > 0) {
      const phonemes = await prisma.phoneme.findMany({
        where: { id: { in: [...phonemeIdsInMistakes] } },
        select: { id: true, symbol: true },
      });
      for (const p of phonemes) {
        phonemeMap.set(p.id, p.symbol);
      }
    }

    // Aggregate: count per phoneme, keep latest error date
    const aggregateMap = new Map<number, { symbol: string; count: number; lastError: Date }>();
    for (const { phonemeId, lastError } of mistakeAgg) {
      const existing = aggregateMap.get(phonemeId);
      if (existing) {
        existing.count++;
        if (lastError > existing.lastError) {
          existing.lastError = lastError;
        }
      } else {
        aggregateMap.set(phonemeId, {
          symbol: phonemeMap.get(phonemeId) ?? "?",
          count: 1,
          lastError,
        });
      }
    }

    const recentMistakes = Array.from(aggregateMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 10)
      .map(([phonemeId, data]) => ({
        phonemeId,
        symbol: data.symbol,
        count: data.count,
        lastError: data.lastError.toISOString().slice(0, 10),
      }));

    // Week activity: group PracticeRecord by date for last 7 days
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);

    const weekRecords = await prisma.practiceRecord.findMany({
      where: { userId, createdAt: { gte: weekStart } },
      select: { createdAt: true, timeMs: true },
    });

    const weekMap = new Map<string, { minutes: number; practices: number }>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      weekMap.set(d.toISOString().slice(0, 10), { minutes: 0, practices: 0 });
    }

    for (const r of weekRecords) {
      const key = r.createdAt.toISOString().slice(0, 10);
      const entry = weekMap.get(key);
      if (entry) {
        entry.practices++;
        entry.minutes += Math.round(r.timeMs / 60000);
      }
    }

    const weekActivity = Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({ date, ...data }));

    // Last interacted phoneme
    const lastProgress = await prisma.learningProgress.findFirst({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: { phonemeId: true },
    });

    // Recent practice records (last 5)
    const recentPracticeRecords = await prisma.practiceRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, type: true, score: true, createdAt: true },
    });

    return reply.send({
      today: {
        phonemesLearned: todayPhonemesLearned,
        practiceCount: todayPracticeCount,
        streak,
      },
      progress: {
        vowel: {
          completed: vowelCompleted,
          total: vowelTotal,
          percent: vowelTotal > 0 ? Math.round((vowelCompleted / vowelTotal) * 100) : 0,
        },
        consonant: {
          completed: consonantCompleted,
          total: consonantTotal,
          percent: consonantTotal > 0 ? Math.round((consonantCompleted / consonantTotal) * 100) : 0,
        },
        overall: {
          completed: overallCompleted,
          total: overallTotal,
          percent: overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0,
        },
      },
      recentMistakes,
      weekActivity,
      lastPhonemeId: lastProgress?.phonemeId ?? null,
      recentRecords: recentPracticeRecords.map((r) => ({
        id: r.id,
        type: r.type,
        score: r.score,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  });
}
