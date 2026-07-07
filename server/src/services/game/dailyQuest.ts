import prisma from "../../db.js";
import { DAILY_QUESTS, type DailyQuestDef } from "./constants.js";

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** 确保用户今天的每日任务已初始化 */
async function ensureDailyQuests(userId: number): Promise<void> {
  const date = todayDate();
  for (const quest of DAILY_QUESTS) {
    await prisma.dailyQuest.upsert({
      where: {
        userId_date_questKey: { userId, date, questKey: quest.key },
      },
      create: {
        userId,
        date,
        questKey: quest.key,
        progress: 0,
        target: quest.target,
      },
      update: {},
    });
  }
}

/** 更新特定任务的进度（只能增加） */
async function updateProgress(
  userId: number,
  questKey: string,
  increment: number = 1,
): Promise<void> {
  const date = todayDate();
  const quest = await prisma.dailyQuest.findUnique({
    where: { userId_date_questKey: { userId, date, questKey } },
  });

  if (!quest || quest.completed) return;

  const newProgress = Math.min(quest.progress + increment, quest.target);
  const completed = newProgress >= quest.target;

  await prisma.dailyQuest.update({
    where: { id: quest.id },
    data: {
      progress: newProgress,
      completed,
    },
  });
}

/** 获取用户今日任务列表 */
export async function getDailyQuests(userId: number) {
  await ensureDailyQuests(userId);

  const date = todayDate();
  const quests = await prisma.dailyQuest.findMany({
    where: { userId, date },
    orderBy: { id: "asc" },
  });

  const allCompleted = quests.length > 0 && quests.every((q) => q.completed);

  return {
    quests: quests.map((q) => ({
      questKey: q.questKey,
      progress: q.progress,
      target: q.target,
      completed: q.completed,
    })),
    allCompleted,
  };
}

/** 检查是否全部完成 */
export async function checkAllCompleted(userId: number): Promise<boolean> {
  const date = todayDate();
  const quests = await prisma.dailyQuest.findMany({
    where: { userId, date },
  });
  return quests.length === DAILY_QUESTS.length && quests.every((q) => q.completed);
}

// 便捷更新方法
export async function onLearnPhoneme(userId: number) {
  await ensureDailyQuests(userId);
  await updateProgress(userId, "learn_3");
}

export async function onPracticeComplete(userId: number) {
  await ensureDailyQuests(userId);
  await updateProgress(userId, "practice_1");
}

export async function onCollectStar(userId: number) {
  await ensureDailyQuests(userId);
  await updateProgress(userId, "collect_10");
}

export async function onChallengeComplete(userId: number) {
  await ensureDailyQuests(userId);
  await updateProgress(userId, "challenge_1");
}
