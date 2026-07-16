// =====================================================================
// 音块余额查询(原在 forge.ts,S18 合成台退役后抽成独立小模块)—— 唯一消费者是
// GET /api/base;捕获/驯服/战斗奖励入账走 catch.ts 的 settleCatch,不经过这里。
// =====================================================================
import prisma from "../../db.js";

export interface SoundBlockBalance {
  phonemeId: number;
  symbol: string;
  soundBlocks: number;
  audioUrl: string | null;
}

/** 该用户所有「有音块余额或已收藏」的音标余额（含音频，供小屋页余额展示）。 */
export async function getSoundBlockBalances(userId: number): Promise<SoundBlockBalance[]> {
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
