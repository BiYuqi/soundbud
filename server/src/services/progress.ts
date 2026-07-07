import prisma from "../db.js";

export async function getAllProgress(userId: number) {
  const progress = await prisma.learningProgress.findMany({
    where: { userId },
    include: {
      phoneme: {
        select: { symbol: true },
      },
    },
    orderBy: { phonemeId: "asc" },
  });

  const completed = progress.filter((p) => p.status === "completed").length;
  const learning = progress.filter((p) => p.status === "learning").length;
  const totalPhonemes = await prisma.phoneme.count();
  const notStarted = totalPhonemes - progress.length;

  return {
    progress: progress.map((p) => ({
      id: p.id,
      phonemeId: p.phonemeId,
      symbol: p.phoneme.symbol,
      status: p.status,
      mastery: p.mastery,
      updatedAt: p.updatedAt,
    })),
    summary: {
      total: totalPhonemes,
      completed,
      learning,
      notStarted: notStarted > 0 ? notStarted : 0,
    },
  };
}

export async function getPhonemeProgress(userId: number, phonemeId: number) {
  return prisma.learningProgress.findUnique({
    where: {
      userId_phonemeId: { userId, phonemeId },
    },
    include: {
      phoneme: {
        select: { symbol: true },
      },
    },
  });
}

export async function upsertProgress(
  userId: number,
  phonemeId: number,
  data: { status?: string; mastery?: number },
) {
  return prisma.learningProgress.upsert({
    where: {
      userId_phonemeId: { userId, phonemeId },
    },
    create: {
      userId,
      phonemeId,
      status: data.status ?? "learning",
      mastery: data.mastery ?? 0,
    },
    update: {
      ...(data.status !== undefined && { status: data.status }),
      ...(data.mastery !== undefined && { mastery: data.mastery }),
    },
  });
}
