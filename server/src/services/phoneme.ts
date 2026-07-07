import prisma from "../db.js";

export async function getAllPhonemes(
  userId: number,
  filters?: { type?: string; subtype?: string },
) {
  const where: Record<string, unknown> = {};

  if (filters?.type) {
    where.type = filters.type;
  }
  if (filters?.subtype) {
    where.subtype = filters.subtype;
  }

  const phonemes = await prisma.phoneme.findMany({
    where,
    orderBy: { sortOrder: "asc" },
    include: {
      audio: {
        take: 1,
        select: { id: true, audioUrl: true, duration: true, speed: true },
      },
      mouthShapes: {
        select: { id: true, imageUrl: true, description: true, view: true },
      },
      progress: {
        where: { userId },
        select: { id: true, status: true, mastery: true },
      },
    },
  });

  return phonemes.map((p) => {
    const { progress, audio, ...rest } = p;
    return {
      ...rest,
      audioUrl: audio[0]?.audioUrl ?? null,
      mouthShapes: p.mouthShapes.map((m) => ({
        imageUrl: m.imageUrl,
        description: m.description,
        view: m.view,
      })),
      progress: progress[0] ?? null,
    };
  });
}

export async function getPhonemeById(phonemeId: number, userId: number) {
  const phoneme = await prisma.phoneme.findUnique({
    where: { id: phonemeId },
    include: {
      audio: {
        select: { id: true, audioUrl: true, duration: true, speed: true },
      },
      mouthShapes: {
        select: {
          id: true,
          imageUrl: true,
          videoUrl: true,
          description: true,
          view: true,
        },
      },
      wordLinks: {
        include: {
          word: {
            select: { id: true, word: true, meaning: true, phonetic: true, image: true, audio: true },
          },
        },
        orderBy: { position: "asc" },
      },
      progress: {
        where: { userId },
        select: { id: true, status: true, mastery: true, updatedAt: true },
      },
    },
  });

  if (!phoneme) {
    return null;
  }

  const { wordLinks, progress, tips, ...rest } = phoneme;

  const parsedTips: string[] = (() => {
    if (!tips) return [];
    try {
      const parsed = JSON.parse(tips);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  const mouthShapes = {
    front: phoneme.mouthShapes.filter((m) => m.view === "front"),
    side: phoneme.mouthShapes.filter((m) => m.view === "side"),
  };

  const words = wordLinks.map((wl) => ({
    id: wl.word.id,
    word: wl.word.word,
    meaning: wl.word.meaning,
    phonetic: wl.word.phonetic,
    image: wl.word.image,
    audio: wl.word.audio,
    position: wl.position,
  }));

  return {
    ...rest,
    pronunciationTips: parsedTips,
    audio: phoneme.audio,
    mouthShapes,
    words,
    progress: progress[0] ?? null,
  };
}
