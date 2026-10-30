// 移植自 server/src/services/practice.ts + routes/practice.ts 的参数校验。
// 出题随机性与原版一致(Math.random 洗牌);判分/进度更新是确定性规则。
import type {
  ListenQuestion,
  MatchQuestion,
  MinimalQuestion,
  PracticeQuestion,
  PracticeSubmitResult,
  PracticeType,
  SpellQuestion,
} from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { PHONEMES, PHONEME_AUDIO, WORD_PHONEMES, findPhoneme, findWord, type PhonemeRow, type WordPhonemeRow, type WordRow } from "./catalog";
import { apiError } from "./api-error";
import { upsertProgress } from "./progress-service";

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

const firstAudioUrl = (phonemeId: number): string | undefined =>
  PHONEME_AUDIO.find((a) => a.phonemeId === phonemeId)?.audioUrl;

/** 正确答案 + 同 type 的 3 个干扰项,洗牌。 */
function buildOptions(correct: PhonemeRow) {
  const distractors = pickRandom(
    PHONEMES.filter((ap) => ap.type === correct.type && ap.id !== correct.id),
    3,
  );
  return shuffle([
    { id: String(correct.id), symbol: correct.symbol },
    ...distractors.map((d) => ({ id: String(d.id), symbol: d.symbol })),
  ]);
}

// --- question generators ---

function generateListenQuestions(count: number, phonemeIds?: number[]): ListenQuestion[] {
  let pool = phonemeIds?.length ? PHONEMES.filter((p) => phonemeIds.includes(p.id)) : [...PHONEMES];
  pool = pool.filter((p) => firstAudioUrl(p.id) !== undefined);

  const selected = pickRandom(pool, Math.min(count, pool.length));
  return selected.map((p) => ({
    questionId: `listen-${p.id}`,
    type: "listen" as const,
    audioUrl: firstAudioUrl(p.id) ?? "",
    correctId: String(p.id),
    options: buildOptions(p),
  }));
}

/** 按 wordId 分组(分组内保持 WordPhoneme 行 id 顺序,即原 findMany 默认顺序)。 */
function groupLinksByWord(phonemeIds?: number[]): Map<number, WordPhonemeRow[]> {
  const links = phonemeIds?.length ? WORD_PHONEMES.filter((l) => phonemeIds.includes(l.phonemeId)) : WORD_PHONEMES;
  const byWord = new Map<number, WordPhonemeRow[]>();
  for (const wl of links) {
    if (!byWord.has(wl.wordId)) byWord.set(wl.wordId, []);
    byWord.get(wl.wordId)!.push(wl);
  }
  return byWord;
}

function generateMatchQuestions(count: number, phonemeIds?: number[]): MatchQuestion[] {
  const wordEntries = [...groupLinksByWord(phonemeIds).entries()].filter(([, links]) => links.length > 0);
  const selected = pickRandom(wordEntries, Math.min(count, wordEntries.length));

  return selected.map(([wordId, links]) => {
    const word = findWord(wordId) as WordRow;
    const correctPhoneme = findPhoneme(links[0].phonemeId) as PhonemeRow;
    return {
      questionId: `match-${wordId}`,
      type: "match" as const,
      word: word.word,
      meaning: word.meaning,
      correctId: String(correctPhoneme.id),
      options: buildOptions(correctPhoneme),
    };
  });
}

function generateSpellQuestions(count: number, phonemeIds?: number[]): SpellQuestion[] {
  // 只保留 2+ 个音标的词
  const multi = [...groupLinksByWord(phonemeIds).entries()].filter(([, links]) => links.length >= 2);
  const selected = pickRandom(multi, Math.min(count, multi.length));

  return selected.map(([wordId, links]) => {
    const word = findWord(wordId) as WordRow;
    const sorted = [...links].sort((a, b) => a.position - b.position);
    const chosen = sorted[Math.floor(Math.random() * sorted.length)];
    const correctPhoneme = findPhoneme(chosen.phonemeId) as PhonemeRow;
    return {
      questionId: `spell-${word.id}-${chosen.position}`,
      type: "spell" as const,
      word: word.word,
      meaning: word.meaning,
      position: chosen.position,
      correctId: String(correctPhoneme.id),
      options: buildOptions(correctPhoneme),
    };
  });
}

function generateMinimalQuestions(count: number, phonemeIds?: number[]): MinimalQuestion[] {
  const phonemes = phonemeIds?.length ? PHONEMES.filter((p) => phonemeIds.includes(p.id)) : PHONEMES;

  const byType: Record<string, PhonemeRow[]> = {};
  for (const p of phonemes) {
    if (!byType[p.type]) byType[p.type] = [];
    byType[p.type].push(p);
  }

  const pairs: Array<[PhonemeRow, PhonemeRow]> = [];
  for (const group of Object.values(byType)) {
    if (group.length < 2) continue;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        pairs.push([group[i], group[j]]);
      }
    }
  }

  const questions: MinimalQuestion[] = [];
  for (const [pA, pB] of pickRandom(pairs, count)) {
    // 每个音标各取 id 最小的一条关联词(原 findFirst)
    const linkA = WORD_PHONEMES.find((l) => l.phonemeId === pA.id);
    const linkB = WORD_PHONEMES.find((l) => l.phonemeId === pB.id);
    if (!linkA || !linkB) continue;
    const wordA = findWord(linkA.wordId) as WordRow;
    const wordB = findWord(linkB.wordId) as WordRow;

    const playFirst = Math.random() < 0.5;
    const audioUrl = playFirst ? (firstAudioUrl(pA.id) ?? "") : (firstAudioUrl(pB.id) ?? "");

    questions.push({
      questionId: `minimal-${pA.id}-${pB.id}`,
      type: "minimal",
      audioUrl,
      wordA: { word: wordA.word, phonemeSymbol: pA.symbol },
      wordB: { word: wordB.word, phonemeSymbol: pB.symbol },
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

const VALID_TYPES = ["listen", "match", "spell", "minimal"];

export function generateQuestions(params: {
  type: PracticeType;
  count: number;
  phonemeIds?: number[];
}): PracticeQuestion[] {
  const { type, count, phonemeIds } = params;
  if (!type || count === undefined || count === null) {
    throw apiError("VALIDATION_ERROR", "type and count are required");
  }
  if (!VALID_TYPES.includes(type)) {
    throw apiError("VALIDATION_ERROR", `Invalid type. Must be one of: ${VALID_TYPES.join(", ")}`);
  }
  switch (type) {
    case "listen":
      return generateListenQuestions(count, phonemeIds);
    case "match":
      return generateMatchQuestions(count, phonemeIds);
    case "spell":
      return generateSpellQuestions(count, phonemeIds);
    case "minimal":
      return generateMinimalQuestions(count, phonemeIds);
  }
}

/** 兜底:没有 correctId 时从 questionId 反推(原逻辑,spell/minimal 取的是 wordId/第一个音标 id,并不精确)。 */
function extractPhonemeId(questionId: string): number {
  const parts = questionId.split("-");
  if (parts[0] === "listen" || parts[0] === "match" || parts[0] === "spell" || parts[0] === "minimal") {
    return Number(parts[1]);
  }
  return 0;
}

const MASTERY_BOOST = 15;
const MASTERY_MAX = 100;
const COMPLETED_THRESHOLD = 80;

export function submitAnswers(
  save: SaveV1,
  data: {
    type: PracticeType;
    answers: Array<{ questionId: string; selectedId: string; correct: boolean; timeMs: number; correctId?: string }>;
  },
  now: Date = new Date(),
): PracticeSubmitResult & { id: number } {
  if (!data.type || !data.answers || !Array.isArray(data.answers)) {
    throw apiError("VALIDATION_ERROR", "type and answers are required");
  }

  const totalQuestions = data.answers.length;
  const correctCount = data.answers.filter((a) => a.correct).length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const totalTimeMs = data.answers.reduce((sum, a) => sum + a.timeMs, 0);

  const mistakeItems = data.answers.filter((a) => !a.correct);
  const mistakes = mistakeItems.length > 0 ? JSON.stringify(mistakeItems) : null;

  const id = save.nextIds.practiceRecord++;
  save.practiceRecords.push({
    id,
    type: data.type,
    score,
    totalQuestions,
    correctCount,
    timeMs: totalTimeMs,
    mistakes,
    createdAt: now.toISOString(),
  });

  for (const answer of data.answers) {
    const phonemeId = answer.correctId ? Number(answer.correctId) : extractPhonemeId(answer.questionId);
    if (Number.isNaN(phonemeId) || phonemeId <= 0) continue;
    // 原版 FK 失败会被 try/catch 吞掉;这里等价于跳过不存在的音标。
    if (!findPhoneme(phonemeId)) continue;

    if (answer.correct) {
      const current = save.learningProgress.find((p) => p.phonemeId === phonemeId);
      const newMastery = Math.min(MASTERY_MAX, (current?.mastery ?? 0) + MASTERY_BOOST);
      const newStatus = newMastery >= COMPLETED_THRESHOLD ? "completed" : "learning";
      upsertProgress(save, phonemeId, { status: newStatus, mastery: newMastery }, now);
    } else {
      // 与原逻辑一致:答错会把该音标状态写回 learning(包括已 completed 的)
      upsertProgress(save, phonemeId, { status: "learning" }, now);
    }
  }

  return { id, score, total: totalQuestions, correct: correctCount, timeMs: totalTimeMs, mistakes: mistakeItems };
}
