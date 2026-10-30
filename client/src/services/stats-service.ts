// 移植自 server/src/routes/stats.ts(GET /api/stats 内联逻辑)。
// 日期键全部按本机本地日期(原为 UTC 的 toISOString().slice(0,10))。
import type { StatsResponse } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { localDateKey } from "../storage/save-store";
import { PHONEMES, findPhoneme } from "./catalog";

export function getStats(save: SaveV1, now: Date = new Date()): StatsResponse {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const todayStartMs = today.getTime();

  const records = save.practiceRecords;
  const byCreatedDesc = [...records].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.id - a.id,
  );

  const todayPhonemesLearned = save.learningProgress.filter(
    (p) => p.status === "completed" && new Date(p.updatedAt).getTime() >= todayStartMs,
  ).length;
  const todayPracticeCount = records.filter((r) => new Date(r.createdAt).getTime() >= todayStartMs).length;

  // Streak:最近一天(今天有练习则从今天,否则从昨天)起连续有练习的天数;取最近 365 条记录。
  const activeDays = new Set<string>();
  for (const r of byCreatedDesc.slice(0, 365)) activeDays.add(localDateKey(new Date(r.createdAt)));

  let streak = 0;
  const check = new Date(today);
  if (!activeDays.has(localDateKey(today))) check.setDate(check.getDate() - 1);
  while (activeDays.has(localDateKey(check))) {
    streak++;
    check.setDate(check.getDate() - 1);
  }

  // vowel / consonant / overall 进度
  const typeTotal = (type: string) => PHONEMES.filter((p) => p.type === type).length;
  const typeCompleted = (type: string) =>
    save.learningProgress.filter((p) => p.status === "completed" && findPhoneme(p.phonemeId)?.type === type).length;
  const vowelTotal = typeTotal("vowel");
  const vowelCompleted = typeCompleted("vowel");
  const consonantTotal = typeTotal("consonant");
  const consonantCompleted = typeCompleted("consonant");
  const overallTotal = vowelTotal + consonantTotal;
  const overallCompleted = vowelCompleted + consonantCompleted;
  const pct = (done: number, total: number) => (total > 0 ? Math.round((done / total) * 100) : 0);

  // 最近错题:解析 mistakes JSON 按 phonemeId 聚合。
  // 注意(与原版一致的既有问题):submitAnswers 存的错题项没有 phonemeId 字段,所以这里恒为空数组。
  const mistakeAgg: Array<{ phonemeId: number; lastError: string }> = [];
  for (const record of byCreatedDesc.filter((r) => r.mistakes !== null).slice(0, 50)) {
    try {
      const parsed = JSON.parse(record.mistakes as string) as Array<{ phonemeId?: number }>;
      for (const m of parsed) {
        if (m.phonemeId) mistakeAgg.push({ phonemeId: m.phonemeId, lastError: record.createdAt });
      }
    } catch {
      // 跳过损坏 JSON
    }
  }
  const aggregateMap = new Map<number, { symbol: string; count: number; lastError: string }>();
  for (const { phonemeId, lastError } of mistakeAgg) {
    const existing = aggregateMap.get(phonemeId);
    if (existing) {
      existing.count++;
      if (lastError > existing.lastError) existing.lastError = lastError;
    } else {
      aggregateMap.set(phonemeId, { symbol: findPhoneme(phonemeId)?.symbol ?? "?", count: 1, lastError });
    }
  }
  const recentMistakes = Array.from(aggregateMap.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10)
    .map(([phonemeId, data]) => ({
      phonemeId,
      symbol: data.symbol,
      count: data.count,
      lastError: localDateKey(new Date(data.lastError)),
    }));

  // 近 7 天活动
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);
  const weekMap = new Map<string, { minutes: number; practices: number }>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    weekMap.set(localDateKey(d), { minutes: 0, practices: 0 });
  }
  for (const r of records) {
    if (new Date(r.createdAt).getTime() < weekStart.getTime()) continue;
    const entry = weekMap.get(localDateKey(new Date(r.createdAt)));
    if (entry) {
      entry.practices++;
      entry.minutes += Math.round(r.timeMs / 60000);
    }
  }
  const weekActivity = Array.from(weekMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({ date, ...data }));

  // 最近交互的音标(updatedAt 最大;并列取先出现者)
  let lastProgress: (typeof save.learningProgress)[number] | undefined;
  for (const p of save.learningProgress) {
    if (!lastProgress || p.updatedAt > lastProgress.updatedAt) lastProgress = p;
  }

  return {
    today: { phonemesLearned: todayPhonemesLearned, practiceCount: todayPracticeCount, streak },
    progress: {
      vowel: { completed: vowelCompleted, total: vowelTotal, percent: pct(vowelCompleted, vowelTotal) },
      consonant: { completed: consonantCompleted, total: consonantTotal, percent: pct(consonantCompleted, consonantTotal) },
      overall: { completed: overallCompleted, total: overallTotal, percent: pct(overallCompleted, overallTotal) },
    },
    recentMistakes,
    weekActivity,
    lastPhonemeId: lastProgress?.phonemeId ?? null,
    recentRecords: byCreatedDesc.slice(0, 5).map((r) => ({
      id: r.id,
      type: r.type,
      score: r.score,
      createdAt: r.createdAt,
    })),
  };
}
