// 移植自 server/src/services/game/dailyQuest.ts —— 仅移植有调用方的部分
// (进度接口 PUT /progress 调用的 onLearnPhoneme / onCollectStar,以及 getDailyQuests)。
// onPracticeComplete / onChallengeComplete / checkAllCompleted 原后端无调用方,未移植。
import type { DailyQuestItem, DailyQuestsResponse } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { localDateKey } from "../storage/save-store";
import { DAILY_QUESTS } from "./game/constants";

/** 确保今天的每日任务已初始化(顺序同 DAILY_QUESTS;顺手清掉往日记录)。 */
function ensureDailyQuests(save: SaveV1, now: Date): string {
  const date = localDateKey(now);
  if (save.dailyQuests.some((q) => q.date !== date)) {
    save.dailyQuests = save.dailyQuests.filter((q) => q.date === date);
  }
  for (const quest of DAILY_QUESTS) {
    if (!save.dailyQuests.some((q) => q.date === date && q.questKey === quest.key)) {
      save.dailyQuests.push({ date, questKey: quest.key, progress: 0, target: quest.target, completed: false });
    }
  }
  return date;
}

/** 只增不减;已完成的任务不再变化。 */
function updateQuestProgress(save: SaveV1, date: string, questKey: string, increment: number = 1): void {
  const quest = save.dailyQuests.find((q) => q.date === date && q.questKey === questKey);
  if (!quest || quest.completed) return;
  const newProgress = Math.min(quest.progress + increment, quest.target);
  quest.progress = newProgress;
  quest.completed = newProgress >= quest.target;
}

export function getDailyQuests(save: SaveV1, now: Date = new Date()): DailyQuestsResponse {
  const date = ensureDailyQuests(save, now);
  const quests: DailyQuestItem[] = save.dailyQuests
    .filter((q) => q.date === date)
    .map((q) => ({ questKey: q.questKey, progress: q.progress, target: q.target, completed: q.completed }));
  return { quests, allCompleted: quests.length > 0 && quests.every((q) => q.completed) };
}

export function onLearnPhoneme(save: SaveV1, now: Date = new Date()): void {
  updateQuestProgress(save, ensureDailyQuests(save, now), "learn_3");
}

export function onCollectStar(save: SaveV1, now: Date = new Date()): void {
  updateQuestProgress(save, ensureDailyQuests(save, now), "collect_10");
}
