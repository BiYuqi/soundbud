// 本地存档(原后端 SQLite 各表)的结构定义。整份存档存 localStorage 的单个 key,带 schema 版本号。
// 表 → 字段对照见 docs/tasks/s25-frontend-only.md「25.0 盘点结论」。

export const SAVE_KEY = "phonokids:v1";
export const SAVE_VERSION = 1;

/** 原 User 表里的档案部分(单用户,id 固定为 1)。 */
export interface ProfileRow {
  id: number;
  username: string;
  nickname: string;
  avatar: string | null;
  autoJumpToNext: boolean;
}

/** 原 User 表里的游戏数值部分。 */
export interface HeroRow {
  starEnergy: number;
  forestXP: number;
  forestLevel: number;
  streak: number;
  lastActiveDate: string | null;
}

export interface LearningProgressRow {
  phonemeId: number;
  status: string;
  mastery: number;
  /** ISO 时间 */
  updatedAt: string;
}

export interface PracticeRecordRow {
  id: number;
  type: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeMs: number;
  /** JSON 字符串(与原表一致) */
  mistakes: string | null;
  /** ISO 时间 */
  createdAt: string;
}

export interface UserPhonemeRow {
  id: number;
  phonemeId: number;
  learnCount: number;
  mastery: number;
  isCollected: boolean;
  battleCount: number;
  masteryLevel: number;
  soundBlocks: number;
  tamed: boolean;
}

export interface BossStateRow {
  /** 本地日期 YYYY-MM-DD */
  day: string;
  damageDealt: number;
  victories: number;
}

export interface DailyActivityRow {
  date: string;
  phonemeId: number;
  learnCount: number;
  practiceCount: number;
  rewardEnergy: number;
}

export interface DailyQuestRow {
  date: string;
  questKey: string;
  progress: number;
  target: number;
  completed: boolean;
}

export interface AchievementRow {
  key: string;
  /** ISO 时间 */
  unlockedAt: string;
}

export interface SaveV1 {
  version: 1;
  profile: ProfileRow;
  hero: HeroRow;
  learningProgress: LearningProgressRow[];
  practiceRecords: PracticeRecordRow[];
  userPhonemes: UserPhonemeRow[];
  bossStates: BossStateRow[];
  dailyActivities: DailyActivityRow[];
  dailyQuests: DailyQuestRow[];
  achievements: AchievementRow[];
  /** 模拟自增主键(UserPhoneme 的插入顺序与 PracticeRecord.id 会被读取方依赖)。 */
  nextIds: { practiceRecord: number; userPhoneme: number };
}

export function defaultProfile(): ProfileRow {
  return { id: 1, username: "player", nickname: "小冒险家", avatar: null, autoJumpToNext: true };
}

export function defaultSave(): SaveV1 {
  return {
    version: SAVE_VERSION,
    profile: defaultProfile(),
    hero: { starEnergy: 0, forestXP: 0, forestLevel: 1, streak: 0, lastActiveDate: null },
    learningProgress: [],
    practiceRecords: [],
    userPhonemes: [],
    bossStates: [],
    dailyActivities: [],
    dailyQuests: [],
    achievements: [],
    nextIds: { practiceRecord: 1, userPhoneme: 1 },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function rows<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v.filter(isRecord) as unknown as T[]) : [];
}

/**
 * 把解析出的任意 JSON 规整成 SaveV1。版本不是 1 / 顶层不是对象 → 返回 null(调用方按损坏处理)。
 * 将来升 schema 时在这里按 version 做迁移。
 */
export function normalizeSave(raw: unknown): SaveV1 | null {
  if (!isRecord(raw) || raw["version"] !== SAVE_VERSION) return null;
  const base = defaultSave();
  const profile = isRecord(raw["profile"]) ? (raw["profile"] as Partial<ProfileRow>) : {};
  const hero = isRecord(raw["hero"]) ? (raw["hero"] as Partial<HeroRow>) : {};
  const nextIds = isRecord(raw["nextIds"]) ? (raw["nextIds"] as Partial<SaveV1["nextIds"]>) : {};
  const practiceRecords = rows<PracticeRecordRow>(raw["practiceRecords"]);
  const userPhonemes = rows<UserPhonemeRow>(raw["userPhonemes"]);
  const maxId = (list: Array<{ id: number }>) => list.reduce((m, r) => (typeof r.id === "number" && r.id > m ? r.id : m), 0);
  return {
    version: SAVE_VERSION,
    profile: { ...base.profile, ...profile },
    hero: { ...base.hero, ...hero },
    learningProgress: rows<LearningProgressRow>(raw["learningProgress"]),
    practiceRecords,
    userPhonemes,
    bossStates: rows<BossStateRow>(raw["bossStates"]),
    dailyActivities: rows<DailyActivityRow>(raw["dailyActivities"]),
    dailyQuests: rows<DailyQuestRow>(raw["dailyQuests"]),
    achievements: rows<AchievementRow>(raw["achievements"]),
    nextIds: {
      practiceRecord: Math.max(Number(nextIds.practiceRecord) || 1, maxId(practiceRecords) + 1),
      userPhoneme: Math.max(Number(nextIds.userPhoneme) || 1, maxId(userPhonemes) + 1),
    },
  };
}
