// =====================================================================
// 小客人订单（S13.3）—— 当日首次 GET /api/base 时若无当日单则生成，交付换音块。
// 选词优先级确定性（userId+day 哈希在候选池内取一项），不落多单，次日换新不堆积。
// =====================================================================
import prisma from "../../db.js";
import { MVP_RECIPE_WORDS } from "./recipes.js";
import { ORDER_REWARDS } from "./economy.js";

export interface BaseOrderItem {
  id: number;
  wordId: number;
  word: string;
  meaning: string;
  status: "pending" | "delivered";
  rewardBlocks: number;
}

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** 确定性哈希（FNV-1a 变体）：同一 userId+day 永远选到候选池里同一个下标。 */
function hashIndex(seed: string, mod: number): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % mod;
}

function parseWordId(blueprintKey: string): number | null {
  const parts = blueprintKey.split(":");
  if (parts.length !== 2 || parts[0] !== "word") return null;
  const id = Number(parts[1]);
  return Number.isNaN(id) ? null : id;
}

interface CandidateWord {
  id: number;
  word: string;
  meaning: string;
  phonemeLinks: { phonemeId: number }[];
}

/**
 * 选词优先级(spec 13.3):
 * ①已解锁配方中还没造过且音块差 ≤2 块的 → ②没造过的任意配方 → ③已造过的词(复购)。
 * "音块差" = 该词所有不同音标里，当前余额不足 1 块的缺口总和(每词内音标互不重复，见 economy.ts 备注)。
 */
async function pickWordForToday(
  userId: number,
  day: string,
): Promise<{ wordId: number; word: string; meaning: string; phonemeCount: number } | null> {
  const [words, userPhonemes, builds] = await Promise.all([
    prisma.word.findMany({
      where: { word: { in: MVP_RECIPE_WORDS } },
      include: { phonemeLinks: { select: { phonemeId: true } } },
    }),
    prisma.userPhoneme.findMany({ where: { userId } }),
    prisma.userBuild.findMany({ where: { userId }, select: { blueprintKey: true } }),
  ]);
  if (words.length === 0) return null;

  const balanceByPhoneme = new Map(userPhonemes.map((u) => [u.phonemeId, u]));
  const builtWordIds = new Set<number>();
  for (const b of builds) {
    const wid = parseWordId(b.blueprintKey);
    if (wid !== null) builtWordIds.add(wid);
  }

  const tier1: CandidateWord[] = [];
  const tier2: CandidateWord[] = [];
  const tier3: CandidateWord[] = [];

  for (const w of words) {
    const distinctPhonemeIds = [...new Set(w.phonemeLinks.map((l) => l.phonemeId))];
    if (builtWordIds.has(w.id)) {
      tier3.push(w);
      continue;
    }
    const known = distinctPhonemeIds.every((pid) => balanceByPhoneme.get(pid)?.isCollected);
    if (known) {
      const deficit = distinctPhonemeIds.reduce(
        (sum, pid) => sum + Math.max(0, 1 - (balanceByPhoneme.get(pid)?.soundBlocks ?? 0)),
        0,
      );
      if (deficit <= 2) {
        tier1.push(w);
        continue;
      }
    }
    tier2.push(w);
  }

  const pool = tier1.length > 0 ? tier1 : tier2.length > 0 ? tier2 : tier3;
  if (pool.length === 0) return null;
  const picked = pool[hashIndex(`${userId}:${day}`, pool.length)];
  const phonemeCount = new Set(picked.phonemeLinks.map((l) => l.phonemeId)).size;
  return { wordId: picked.id, word: picked.word, meaning: picked.meaning, phonemeCount };
}

async function loadOrderItem(
  row: { id: number; wordId: number; status: string },
): Promise<BaseOrderItem | null> {
  const word = await prisma.word.findUnique({
    where: { id: row.wordId },
    include: { phonemeLinks: { select: { phonemeId: true } } },
  });
  if (!word) return null;
  const phonemeCount = new Set(word.phonemeLinks.map((l) => l.phonemeId)).size;
  return {
    id: row.id,
    wordId: row.wordId,
    word: word.word,
    meaning: word.meaning,
    status: row.status === "delivered" ? "delivered" : "pending",
    rewardBlocks: phonemeCount * ORDER_REWARDS.PER_PHONEME_BLOCKS,
  };
}

/** GET /api/base 附带调用:当日无单则生成,否则原样返回当日单(pending 或 delivered)。 */
export async function getOrCreateTodayOrder(userId: number): Promise<BaseOrderItem | null> {
  const day = todayDate();
  const existing = await prisma.userOrder.findUnique({ where: { userId_day: { userId, day } } });
  if (existing) return loadOrderItem(existing);

  const picked = await pickWordForToday(userId, day);
  if (!picked) return null;

  try {
    const created = await prisma.userOrder.create({
      data: { userId, wordId: picked.wordId, day, status: "pending" },
    });
    return loadOrderItem(created);
  } catch {
    // 并发竞态(极少见,例如同一用户两个 tab 同时首次加载):另一请求已建单,回退读现有的。
    const existing2 = await prisma.userOrder.findUnique({ where: { userId_day: { userId, day } } });
    return existing2 ? loadOrderItem(existing2) : null;
  }
}

// =====================
// POST /api/base/order/deliver
// =====================
export type DeliverFailReason = "no_order" | "already_delivered" | "not_built";

export interface DeliverSuccess {
  ok: true;
  rewardBlocks: number;
  soundBlocks: { phonemeId: number; symbol: string; soundBlocks: number; audioUrl: string | null }[];
}
export interface DeliverFailure {
  ok: false;
  reason: DeliverFailReason;
}
export type DeliverResult = DeliverSuccess | DeliverFailure;

export async function deliverOrder(userId: number): Promise<DeliverResult> {
  const day = todayDate();
  const order = await prisma.userOrder.findUnique({ where: { userId_day: { userId, day } } });
  if (!order) return { ok: false, reason: "no_order" };
  if (order.status === "delivered") return { ok: false, reason: "already_delivered" };

  // 发货的是复制品,实体不离岛——只核验"当前岛上是否存在该单词的实体"，不消耗它。
  const builds = await prisma.userBuild.findMany({ where: { userId }, select: { blueprintKey: true } });
  const built = builds.some((b) => parseWordId(b.blueprintKey) === order.wordId);
  if (!built) return { ok: false, reason: "not_built" };

  const word = await prisma.word.findUnique({
    where: { id: order.wordId },
    include: { phonemeLinks: { select: { phonemeId: true } } },
  });
  if (!word) return { ok: false, reason: "not_built" };
  const distinctPhonemeIds = [...new Set(word.phonemeLinks.map((l) => l.phonemeId))];

  await prisma.$transaction(async (tx) => {
    await tx.userOrder.update({ where: { id: order.id }, data: { status: "delivered" } });
    for (const pid of distinctPhonemeIds) {
      await tx.userPhoneme.update({
        where: { userId_phonemeId: { userId, phonemeId: pid } },
        data: { soundBlocks: { increment: ORDER_REWARDS.PER_PHONEME_BLOCKS } },
      });
    }
  });

  const rows = await prisma.userPhoneme.findMany({
    where: { userId, OR: [{ soundBlocks: { gt: 0 } }, { isCollected: true }] },
    include: { phoneme: { select: { id: true, symbol: true, audio: { take: 1, select: { audioUrl: true } } } } },
    orderBy: { phonemeId: "asc" },
  });
  const soundBlocks = rows.map((r) => ({
    phonemeId: r.phoneme.id,
    symbol: r.phoneme.symbol,
    soundBlocks: r.soundBlocks,
    audioUrl: r.phoneme.audio[0]?.audioUrl ?? null,
  }));

  return { ok: true, rewardBlocks: distinctPhonemeIds.length * ORDER_REWARDS.PER_PHONEME_BLOCKS, soundBlocks };
}
