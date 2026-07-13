// =====================================================================
// 合成台结算 service（S5）—— 音块按序拼单词，查表判定，扣音块/落 UserBuild。
// 判定纯查表（WordPhoneme 完整有序序列），无 AI、无随机性，前端已做一次即时判，
// 这里是后端复核（防竞态：音块被并发请求抢先扣掉）。
// =====================================================================
import prisma from "../../db.js";
import { Prisma } from "../../generated/prisma/client.js";
import { isMvpRecipe, MVP_RECIPE_WORDS } from "./recipes.js";

export interface SoundBlockBalance {
  phonemeId: number;
  symbol: string;
  soundBlocks: number;
  audioUrl: string | null;
}

export interface BaseRecipePhoneme {
  phonemeId: number;
  symbol: string;
  position: number;
  known: boolean;
  /** 该音标所在大陆区域(未收集时前端用来提示"去 XX 岛抓这个音")。 */
  region: string;
}

export interface BaseRecipeItem {
  wordId: number;
  word: string;
  meaning: string;
  audioUrl: string | null;
  phonemes: BaseRecipePhoneme[];
  canAttempt: boolean;
  built: boolean;
}

export interface BaseBuildItem {
  id: number;
  wordId: number;
  word: string;
  gridX: number;
  gridY: number;
}

export interface BaseData {
  soundBlocks: SoundBlockBalance[];
  recipes: BaseRecipeItem[];
  builds: BaseBuildItem[];
}

/** 该用户所有「有音块余额或已收藏」的音标余额（含音频，供背包条播放）。 */
async function getSoundBlockBalances(userId: number): Promise<SoundBlockBalance[]> {
  const rows = await prisma.userPhoneme.findMany({
    where: { userId, OR: [{ soundBlocks: { gt: 0 } }, { isCollected: true }] },
    include: {
      phoneme: {
        select: { id: true, symbol: true, audio: { take: 1, select: { audioUrl: true } } },
      },
    },
    orderBy: { phonemeId: "asc" },
  });
  return rows.map((r) => ({
    phonemeId: r.phoneme.id,
    symbol: r.phoneme.symbol,
    soundBlocks: r.soundBlocks,
    audioUrl: r.phoneme.audio[0]?.audioUrl ?? null,
  }));
}

/** parse "word:<wordId>" -> wordId；解析失败返回 null。 */
function parseWordId(blueprintKey: string): number | null {
  const parts = blueprintKey.split(":");
  if (parts.length !== 2 || parts[0] !== "word") return null;
  const id = Number(parts[1]);
  return Number.isNaN(id) ? null : id;
}

/** GET /api/base — 家园岛页所需的全部数据。 */
export async function getBaseData(userId: number): Promise<BaseData> {
  const [soundBlocks, words, userPhonemes, builds] = await Promise.all([
    getSoundBlockBalances(userId),
    prisma.word.findMany({
      where: { word: { in: MVP_RECIPE_WORDS } },
      include: {
        phonemeLinks: {
          include: { phoneme: { select: { id: true, symbol: true, region: true } } },
          orderBy: { position: "asc" },
        },
      },
    }),
    prisma.userPhoneme.findMany({ where: { userId, isCollected: true }, select: { phonemeId: true } }),
    prisma.userBuild.findMany({ where: { userId }, orderBy: { id: "asc" } }),
  ]);

  const collected = new Set(userPhonemes.map((u) => u.phonemeId));
  const wordById = new Map(words.map((w) => [w.id, w]));

  const builtWordIds = new Set<number>();
  for (const b of builds) {
    const wid = parseWordId(b.blueprintKey);
    if (wid !== null) builtWordIds.add(wid);
  }

  const recipes: BaseRecipeItem[] = words.map((w) => {
    const phonemes = w.phonemeLinks.map((link) => ({
      phonemeId: link.phoneme.id,
      symbol: link.phoneme.symbol,
      position: link.position,
      known: collected.has(link.phoneme.id),
      region: link.phoneme.region,
    }));
    return {
      wordId: w.id,
      word: w.word,
      meaning: w.meaning,
      audioUrl: w.audio,
      phonemes,
      canAttempt: phonemes.length > 0 && phonemes.every((p) => p.known),
      built: builtWordIds.has(w.id),
    };
  });

  const buildItems: BaseBuildItem[] = builds.map((b) => {
    const wid = parseWordId(b.blueprintKey) ?? -1;
    return {
      id: b.id,
      wordId: wid,
      word: wordById.get(wid)?.word ?? "",
      gridX: b.gridX,
      gridY: b.gridY,
    };
  });

  return { soundBlocks, recipes, builds: buildItems };
}

// =====================
// POST /api/base/forge
// =====================
export type ForgeFailReason = "not_a_recipe" | "wrong_order" | "insufficient_blocks" | "grid_occupied";

export interface ForgeSuccess {
  ok: true;
  build: BaseBuildItem;
  soundBlocks: SoundBlockBalance[];
}
export interface ForgeFailure {
  ok: false;
  reason: ForgeFailReason;
  wrongIndex?: number;
  missingPhonemeId?: number;
}
export type ForgeResult = ForgeSuccess | ForgeFailure;

export async function attemptForge(
  userId: number,
  wordId: number,
  attemptedPhonemeIds: number[],
  gridX: number,
  gridY: number,
): Promise<ForgeResult> {
  const word = await prisma.word.findUnique({
    where: { id: wordId },
    include: { phonemeLinks: { orderBy: { position: "asc" } } },
  });

  if (!word || !isMvpRecipe(word.word)) {
    return { ok: false, reason: "not_a_recipe" };
  }

  const trueSeq = word.phonemeLinks.map((wp) => wp.phonemeId);

  // 顺序敏感比较：长度不符或某一位不 match，找到第一个不匹配的下标。
  let wrongIndex = -1;
  const maxLen = Math.max(trueSeq.length, attemptedPhonemeIds.length);
  for (let i = 0; i < maxLen; i++) {
    if (trueSeq[i] !== attemptedPhonemeIds[i]) {
      wrongIndex = i;
      break;
    }
  }
  if (wrongIndex !== -1) {
    return { ok: false, reason: "wrong_order", wrongIndex };
  }

  // 统计每个 phonemeId 在序列里出现的次数，逐个核对音块余额。
  const counts = new Map<number, number>();
  for (const pid of trueSeq) counts.set(pid, (counts.get(pid) ?? 0) + 1);

  const userPhonemes = await prisma.userPhoneme.findMany({
    where: { userId, phonemeId: { in: [...counts.keys()] } },
  });
  const balanceByPhoneme = new Map(userPhonemes.map((u) => [u.phonemeId, u.soundBlocks]));

  for (const [pid, needed] of counts) {
    const have = balanceByPhoneme.get(pid) ?? 0;
    if (have < needed) {
      return { ok: false, reason: "insufficient_blocks", missingPhonemeId: pid };
    }
  }

  try {
    const build = await prisma.$transaction(async (tx) => {
      for (const [pid, needed] of counts) {
        await tx.userPhoneme.update({
          where: { userId_phonemeId: { userId, phonemeId: pid } },
          data: { soundBlocks: { decrement: needed } },
        });
      }
      return tx.userBuild.create({
        data: { userId, blueprintKey: `word:${wordId}`, gridX, gridY },
      });
    });

    const soundBlocks = await getSoundBlockBalances(userId);
    return {
      ok: true,
      build: { id: build.id, wordId, word: word.word, gridX: build.gridX, gridY: build.gridY },
      soundBlocks,
    };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { ok: false, reason: "grid_occupied" };
    }
    throw err;
  }
}

// =====================
// PATCH /api/base/builds/:id — 移动实体
// =====================
export type MoveFailReason = "not_found" | "forbidden" | "grid_occupied";
export type MoveResult =
  | { ok: true; build: { id: number; gridX: number; gridY: number } }
  | { ok: false; reason: MoveFailReason };

export async function moveBuild(userId: number, buildId: number, gridX: number, gridY: number): Promise<MoveResult> {
  const build = await prisma.userBuild.findUnique({ where: { id: buildId } });
  if (!build) return { ok: false, reason: "not_found" };
  if (build.userId !== userId) return { ok: false, reason: "forbidden" };

  try {
    const updated = await prisma.userBuild.update({
      where: { id: buildId },
      data: { gridX, gridY },
    });
    return { ok: true, build: { id: updated.id, gridX: updated.gridX, gridY: updated.gridY } };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { ok: false, reason: "grid_occupied" };
    }
    throw err;
  }
}

// =====================
// DELETE /api/base/builds/:id — 收回（退一半音块，防误触懊悔）
// =====================
export type RecallFailReason = "not_found" | "forbidden";
export type RecallResult =
  | { ok: true; soundBlocks: SoundBlockBalance[] }
  | { ok: false; reason: RecallFailReason };

export async function recallBuild(userId: number, buildId: number): Promise<RecallResult> {
  const build = await prisma.userBuild.findUnique({ where: { id: buildId } });
  if (!build) return { ok: false, reason: "not_found" };
  if (build.userId !== userId) return { ok: false, reason: "forbidden" };

  const wordId = parseWordId(build.blueprintKey);
  const word = wordId !== null
    ? await prisma.word.findUnique({ where: { id: wordId }, include: { phonemeLinks: true } })
    : null;

  await prisma.$transaction(async (tx) => {
    if (word) {
      const counts = new Map<number, number>();
      for (const link of word.phonemeLinks) counts.set(link.phonemeId, (counts.get(link.phonemeId) ?? 0) + 1);

      for (const [pid, count] of counts) {
        // 现有 8 个 MVP 配方无同词内重复音标(count 恒为 1),Math.floor(count/2) 恒为 0——
        // "退一半"这个设计意图在 count=1 时无法用整数表达,原写法等于永远退 0(真实 bug,
        // 用户实测反馈"收回音块没回来"实锤)。改成至少保底退 1,若未来配方出现同音标
        // 重复(count>=2)则仍按"一半"发放,不破坏那种场景下的原意图。
        const refund = Math.max(1, Math.floor(count / 2));
        if (refund > 0) {
          await tx.userPhoneme.update({
            where: { userId_phonemeId: { userId, phonemeId: pid } },
            data: { soundBlocks: { increment: refund } },
          });
        }
      }
    }
    await tx.userBuild.delete({ where: { id: buildId } });
  });

  const soundBlocks = await getSoundBlockBalances(userId);
  return { ok: true, soundBlocks };
}
