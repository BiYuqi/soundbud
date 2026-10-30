// 移植自 server/src/routes/profile.ts(summary / 改档案 / 清数据)。无登录,档案固定一份。
import type { ProfileSummaryResponse, UserResponse } from "../types/api";
import { defaultSave, type SaveV1 } from "../storage/save-schema";
import { apiError } from "./api-error";
import { PHONEMES } from "./catalog";
import { getAchievements } from "./achievement-service";

export function toUserResponse(save: SaveV1): UserResponse {
  const p = save.profile;
  return { id: p.id, username: p.username, nickname: p.nickname, avatar: p.avatar, autoJumpToNext: p.autoJumpToNext };
}

export function getProfileSummary(save: SaveV1): ProfileSummaryResponse {
  const achievements = getAchievements(save);
  return {
    // 音块总量:各音标 soundBlocks 求和(与 base 页同口径,不是 starEnergy)
    soundBlocks: save.userPhonemes.reduce((sum, u) => sum + u.soundBlocks, 0),
    codex: { collected: save.userPhonemes.filter((u) => u.isCollected).length, total: PHONEMES.length },
    battle: { victories: save.bossStates.reduce((sum, s) => sum + s.victories, 0) },
    achievements: { unlocked: achievements.unlockedCount, total: achievements.total },
  };
}

export function updateProfile(
  save: SaveV1,
  data: { nickname?: string; avatar?: string; autoJumpToNext?: boolean },
): UserResponse {
  const { nickname, avatar, autoJumpToNext } = data;
  if (nickname === undefined && avatar === undefined && autoJumpToNext === undefined) {
    throw apiError("VALIDATION_ERROR", "nickname, avatar, or autoJumpToNext required");
  }
  if (nickname !== undefined) save.profile.nickname = nickname;
  if (avatar !== undefined) save.profile.avatar = avatar;
  if (autoJumpToNext !== undefined) save.profile.autoJumpToNext = autoJumpToNext;
  return toUserResponse(save);
}

/**
 * 清除学习数据。原后端只删 PracticeRecord + LearningProgress(不动捕获/音块/Boss/成就等);
 * S25 文档要求「清 localStorage 命名空间」,这里按文档重置整份存档,但保留档案(昵称/头像/自动跳转),
 * 因为 UI 文案是「删除学习记录和进度」,且 AuthContext 内存里的档案不会随之刷新。
 */
export function clearLearningData(save: SaveV1): void {
  const fresh = defaultSave();
  fresh.profile = save.profile;
  Object.assign(save, fresh);
}
