import prisma from "../db.js";
import { upsertProgress } from "./progress.js";

// --- helpers ---

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom<T>(arr: T[], count: number): T[] {
  return shuffle(arr).slice(0, count);
}

// --- question generators ---

async function generateListenQuestions(count: number, phonemeIds?: number[]) {
  let pool = phonemeIds?.length
    ? await prisma.phoneme.findMany({
        where: { id: { in: phonemeIds } },
        include: { audio: { take: 1, select: { audioUrl: true } } },
      })
    : await prisma.phoneme.findMany({
        include: { audio: { take: 1, select: { audioUrl: true } } },
      });

  // Filter to only phonemes that have audio
  pool = pool.filter((p) => p.audio.length > 0);

  const selected = pickRandom(pool, Math.min(count, pool.length));

  // Build a lookup of all phonemes grouped by type for distractor selection
  const allByType: Record<string, Array<{ id: number; symbol: string; type: string }>> = {};
  const allPhonemes = await prisma.phoneme.findMany({
    select: { id: true, symbol: true, type: true },
  });
  for (const p of allPhonemes) {
    if (!allByType[p.type]) allByType[p.type] = [];
    allByType[p.type].push(p);
  }

  return selected.map((p) => {
    const sameType = allByType[p.type] ?? [];
    const distractors = pickRandom(
      sameType.filter((sp) => sp.id !== p.id),
      3,
    );
    const options = shuffle([
      { id: String(p.id), symbol: p.symbol },
      ...distractors.map((d) => ({ id: String(d.id), symbol: d.symbol })),
    ]);

    return {
      questionId: `listen-${p.id}`,
      type: "listen" as const,
      audioUrl: p.audio[0]?.audioUrl ?? "",
      correctId: String(p.id),
      options,
    };
  });
}

async function generateMatchQuestions(count: number, phonemeIds?: number[]) {
  // Get WordPhoneme links, optionally filtered by phonemeIds
  const where = phonemeIds?.length ? { phonemeId: { in: phonemeIds } } : {};

  const wordLinks = await prisma.wordPhoneme.findMany({
    where,
    include: {
      word: { select: { id: true, word: true, meaning: true } },
      phoneme: { select: { id: true, symbol: true, type: true } },
    },
  });

  // Group by word
  const byWord = new Map<number, typeof wordLinks>();
  for (const wl of wordLinks) {
    if (!byWord.has(wl.wordId)) byWord.set(wl.wordId, []);
    byWord.get(wl.wordId)!.push(wl);
  }

  // Only pick words that have at least 1 phoneme link
  const wordEntries = [...byWord.entries()].filter(([, links]) => links.length > 0);
  const selected = pickRandom(wordEntries, Math.min(count, wordEntries.length));

  // Build phoneme pool for distractors
  const allPhonemes = await prisma.phoneme.findMany({
    select: { id: true, symbol: true, type: true },
  });

  return selected.map(([wordId, links]) => {
    const primaryLink = links[0];
    const word = primaryLink.word;
    const correctPhoneme = primaryLink.phoneme;

    // 3 distractors from same type
    const sameType = allPhonemes.filter(
      (ap) => ap.type === correctPhoneme.type && ap.id !== correctPhoneme.id,
    );
    const distractors = pickRandom(sameType, 3);
    const options = shuffle([
      { id: String(correctPhoneme.id), symbol: correctPhoneme.symbol },
      ...distractors.map((d) => ({ id: String(d.id), symbol: d.symbol })),
    ]);

    return {
      questionId: `match-${wordId}`,
      type: "match" as const,
      word: word.word,
      meaning: word.meaning,
      correctId: String(correctPhoneme.id),
      options,
    };
  });
}

async function generateSpellQuestions(count: number, phonemeIds?: number[]) {
  // Get WordPhoneme links
  const where = phonemeIds?.length ? { phonemeId: { in: phonemeIds } } : {};

  const wordLinks = await prisma.wordPhoneme.findMany({
    where,
    include: {
      word: { select: { id: true, word: true, meaning: true } },
      phoneme: { select: { id: true, symbol: true, type: true } },
    },
  });

  // Group by word — only keep words with 2+ phonemes
  const byWord = new Map<
    number,
    { word: { id: number; word: string; meaning: string }; links: typeof wordLinks }
  >();
  for (const wl of wordLinks) {
    if (!byWord.has(wl.wordId)) {
      byWord.set(wl.wordId, { word: wl.word, links: [] });
    }
    byWord.get(wl.wordId)!.links.push(wl);
  }

  const multiPhonemeWords = [...byWord.values()].filter((v) => v.links.length >= 2);
  const selected = pickRandom(multiPhonemeWords, Math.min(count, multiPhonemeWords.length));

  // Build phoneme pool for options
  const allPhonemes = await prisma.phoneme.findMany({
    select: { id: true, symbol: true, type: true },
  });

  return selected.map(({ word, links }) => {
    // Sort links by position
    const sorted = [...links].sort((a, b) => a.position - b.position);
    // Pick a random position
    const chosen = sorted[Math.floor(Math.random() * sorted.length)];
    const correctPhoneme = chosen.phoneme;

    // 3 distractors from same type
    const sameType = allPhonemes.filter(
      (ap) => ap.type === correctPhoneme.type && ap.id !== correctPhoneme.id,
    );
    const distractors = pickRandom(sameType, 3);
    const options = shuffle([
      { id: String(correctPhoneme.id), symbol: correctPhoneme.symbol },
      ...distractors.map((d) => ({ id: String(d.id), symbol: d.symbol })),
    ]);

    return {
      questionId: `spell-${word.id}-${chosen.position}`,
      type: "spell" as const,
      word: word.word,
      meaning: word.meaning,
      position: chosen.position,
      correctId: String(correctPhoneme.id),
      options,
    };
  });
}

async function generateMinimalQuestions(count: number, phonemeIds?: number[]) {
  // Minimal pairs: find words that differ by one phoneme
  // Strategy: find phoneme pairs of the same type, then for each find words
  const phonemes = phonemeIds?.length
    ? await prisma.phoneme.findMany({
        where: { id: { in: phonemeIds } },
        select: { id: true, symbol: true, type: true },
      })
    : await prisma.phoneme.findMany({
        select: { id: true, symbol: true, type: true },
      });

  // Group phonemes by type
  const byType: Record<string, typeof phonemes> = {};
  for (const p of phonemes) {
    if (!byType[p.type]) byType[p.type] = [];
    byType[p.type].push(p);
  }

  // For each type, form pairs of phonemes
  const pairs: Array<[typeof phonemes[number], typeof phonemes[number]]> = [];
  for (const [, group] of Object.entries(byType)) {
    if (group.length < 2) continue;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        pairs.push([group[i], group[j]]);
      }
    }
  }

  const shuffledPairs = pickRandom(pairs, count);

  const questions: Array<{
    questionId: string;
    type: "minimal";
    audioUrl: string;
    wordA: { word: string; phonemeSymbol: string };
    wordB: { word: string; phonemeSymbol: string };
    correctId: string;
    options: Array<{ id: string; symbol: string }>;
  }> = [];

  for (const [pA, pB] of shuffledPairs) {
    // Find one word for each phoneme via WordPhoneme
    const linkA = await prisma.wordPhoneme.findFirst({
      where: { phonemeId: pA.id },
      include: { word: true },
    });
    const linkB = await prisma.wordPhoneme.findFirst({
      where: { phonemeId: pB.id },
      include: { word: true },
    });

    if (!linkA || !linkB) continue;

    // Also get audio for pA
    const audioA = await prisma.phonemeAudio.findFirst({
      where: { phonemeId: pA.id },
      select: { audioUrl: true },
    });
    // And audio for pB
    const audioB = await prisma.phonemeAudio.findFirst({
      where: { phonemeId: pB.id },
      select: { audioUrl: true },
    });

    // Randomly decide which is the "correct" one being played
    const playFirst = Math.random() < 0.5;
    const audioUrl = playFirst ? (audioA?.audioUrl ?? "") : (audioB?.audioUrl ?? "");

    questions.push({
      questionId: `minimal-${pA.id}-${pB.id}`,
      type: "minimal",
      audioUrl,
      wordA: { word: linkA.word.word, phonemeSymbol: pA.symbol },
      wordB: { word: linkB.word.word, phonemeSymbol: pB.symbol },
      correctId: playFirst ? String(pA.id) : String(pB.id),
      options: [
        { id: String(pA.id), symbol: pA.symbol },
        { id: String(pB.id), symbol: pB.symbol },
      ],
    });
  }

  return questions;
}

// --- public API ---

export async function generateQuestions(params: {
  type: string;
  count: number;
  phonemeIds?: number[];
}) {
  switch (params.type) {
    case "listen":
      return generateListenQuestions(params.count, params.phonemeIds);
    case "match":
      return generateMatchQuestions(params.count, params.phonemeIds);
    case "spell":
      return generateSpellQuestions(params.count, params.phonemeIds);
    case "minimal":
      return generateMinimalQuestions(params.count, params.phonemeIds);
    default:
      throw new Error(`Unknown practice type: ${params.type}`);
  }
}

export async function submitAnswers(
  userId: number,
  data: {
    type: string;
    answers: Array<{
      questionId: string;
      selectedId: string;
      correct: boolean;
      timeMs: number;
      correctId?: string;
    }>;
  },
) {
  const totalQuestions = data.answers.length;
  const correctCount = data.answers.filter((a) => a.correct).length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const totalTimeMs = data.answers.reduce((sum, a) => sum + a.timeMs, 0);

  // Build mistakes list
  const mistakeItems = data.answers.filter((a) => !a.correct);
  const mistakes = mistakeItems.length > 0 ? JSON.stringify(mistakeItems) : null;

  const record = await prisma.practiceRecord.create({
    data: {
      userId,
      type: data.type,
      score,
      totalQuestions,
      correctCount,
      timeMs: totalTimeMs,
      mistakes,
    },
  });

  // Update LearningProgress for each answered phoneme
  const MASTERY_BOOST = 15;
  const MASTERY_MAX = 100;
  const COMPLETED_THRESHOLD = 80;

  for (const answer of data.answers) {
    const phonemeId = answer.correctId
      ? Number(answer.correctId)
      : extractPhonemeId(answer.questionId);

    if (Number.isNaN(phonemeId) || phonemeId <= 0) continue;

    try {
      if (answer.correct) {
        // Get current progress to calculate new mastery
        const current = await prisma.learningProgress.findUnique({
          where: { userId_phonemeId: { userId, phonemeId } },
          select: { mastery: true },
        });
        const newMastery = Math.min(
          MASTERY_MAX,
          (current?.mastery ?? 0) + MASTERY_BOOST,
        );
        const newStatus = newMastery >= COMPLETED_THRESHOLD ? "completed" : "learning";
        await upsertProgress(userId, phonemeId, {
          status: newStatus,
          mastery: newMastery,
        });
      } else {
        // Mark as learning if not already tracked
        await upsertProgress(userId, phonemeId, { status: "learning" });
      }
    } catch {
      // Non-critical: don't fail the submission if progress update fails
    }
  }

  return {
    id: record.id,
    score,
    total: totalQuestions,
    correct: correctCount,
    timeMs: totalTimeMs,
    mistakes: mistakeItems,
  };
}

/** Fallback: extract phoneme ID from questionId when correctId is not provided */
function extractPhonemeId(questionId: string): number {
  // Formats: "listen-{id}", "match-{wordId}", "spell-{wordId}-{pos}", "minimal-{idA}-{idB}"
  const parts = questionId.split("-");
  if (parts[0] === "listen" || parts[0] === "match") {
    return Number(parts[1]);
  }
  if (parts[0] === "spell") {
    return Number(parts[1]); // wordId — not ideal, but fallback
  }
  if (parts[0] === "minimal") {
    return Number(parts[1]); // first phoneme ID
  }
  return 0;
}
