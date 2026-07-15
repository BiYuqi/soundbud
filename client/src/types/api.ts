// Auth
export interface UserResponse {
  id: number;
  username: string;
  nickname: string;
  avatar: string | null;
  autoJumpToNext: boolean;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

// Phoneme
export interface PhonemeAudioItem {
  audioUrl: string;
  duration: number | null;
  speed: string;
}

export interface MouthShapeItem {
  imageUrl: string;
  videoUrl: string | null;
  description: string;
  view: string;
}

export interface PhonemeProgressSummary {
  status: string;
  mastery: number;
}

export interface PhonemeListItem {
  id: number;
  symbol: string;
  type: string;
  subtype: string;
  region: string;
  description: string;
  difficulty: number;
  audioUrl: string | null;
  monsterSprite: string | null;
  mouthShapes: MouthShapeItem[];
  progress: PhonemeProgressSummary | null;
}

export interface PhonemeMouthShapes {
  front: MouthShapeItem[];
  side: MouthShapeItem[];
}

export interface PhonemeProgressDetail {
  status: string;
  mastery: number;
  updatedAt: string;
}

export interface PhonemeDetailWord {
  id: number;
  word: string;
  meaning: string;
  phonetic: string | null;
  image: string | null;
  audio: string | null;
  position: number;
}

export interface PhonemeDetail {
  id: number;
  symbol: string;
  type: string;
  subtype: string;
  description: string;
  difficulty: number;
  pronunciationTips: string[];
  audio: PhonemeAudioItem[];
  mouthShapes: PhonemeMouthShapes;
  words: PhonemeDetailWord[];
  progress: PhonemeProgressDetail | null;
}

// Word
export interface WordPhonemeLink {
  id: number;
  symbol: string;
  position: number;
}

export interface WordListItem {
  id: number;
  word: string;
  meaning: string;
  phonetic: string | null;
  image: string | null;
  audioUrl: string | null;
  isMvpRecipe: boolean;
  phonemes: WordPhonemeLink[];
}

export interface PhonemeBreakdownItem {
  letter: string;
  phoneme: string;
  phonemeId: number;
  audioUrl: string;
}

export interface MinimalPair {
  id: number;
  word: string;
  meaning: string;
  phoneme: string;
  phonetic: string | null;
  audioUrl: string;
}

export interface WordDetail {
  id: number;
  word: string;
  meaning: string;
  phonetic: string | null;
  image: string | null;
  audioUrl: string | null;
  isMvpRecipe: boolean;
  phonemeBreakdown: PhonemeBreakdownItem[];
  minimalPairs: MinimalPair[];
}

// Progress
export interface ProgressItem {
  phonemeId: number;
  symbol: string;
  status: string;
  mastery: number;
  updatedAt: string;
}

export interface ProgressSummary {
  total: number;
  completed: number;
  learning: number;
  notStarted: number;
}

export interface ProgressResponse {
  progress: ProgressItem[];
  summary: ProgressSummary;
}

// Profile summary — v2 一屏聚合数据（S16）
export interface ProfileSummaryResponse {
  soundBlocks: number;
  codex: { collected: number; total: number };
  base: { builds: number };
  battle: { victories: number };
  achievements: { unlocked: number; total: number };
}

// Practice — /practice 路由已从导航/App.tsx 移除(S7),代码保留待后续改造复用,故类型仍需保留
export type PracticeType = "listen" | "match" | "spell" | "minimal";

export interface PracticeOption {
  id: string;
  symbol: string;
}

interface BaseQuestion {
  questionId: string;
  type: PracticeType;
  correctId: string;
  options: PracticeOption[];
}

export interface ListenQuestion extends BaseQuestion {
  type: "listen";
  audioUrl: string;
}

export interface MatchQuestion extends BaseQuestion {
  type: "match";
  word: string;
  meaning: string;
}

export interface SpellQuestion extends BaseQuestion {
  type: "spell";
  word: string;
  meaning: string;
  position: number;
}

export interface MinimalQuestion extends BaseQuestion {
  type: "minimal";
  audioUrl: string;
  wordA: { word: string; phonemeSymbol: string };
  wordB: { word: string; phonemeSymbol: string };
}

export type PracticeQuestion =
  | ListenQuestion
  | MatchQuestion
  | SpellQuestion
  | MinimalQuestion;

export interface PracticeSubmitResult {
  score: number;
  total: number;
  correct: number;
  timeMs: number;
  mistakes: Array<{
    questionId: string;
    selectedId: string;
    correct: boolean;
    timeMs: number;
  }>;
}

// Stats
export interface StatsResponse {
  today: {
    phonemesLearned: number;
    practiceCount: number;
    streak: number;
  };
  progress: {
    vowel: { completed: number; total: number; percent: number };
    consonant: { completed: number; total: number; percent: number };
    overall: { completed: number; total: number; percent: number };
  };
  recentMistakes: Array<{
    phonemeId: number;
    symbol: string;
    count: number;
    lastError: string;
  }>;
  weekActivity: Array<{
    date: string;
    minutes: number;
    practices: number;
  }>;
  lastPhonemeId: number | null;
  recentRecords: Array<{
    id: number;
    type: string;
    score: number;
    createdAt: string;
  }>;
}

// =====================
// Game / 勇者 · 据点 (原 Forest，语义 remap)
// =====================
export interface HeroSkillState {
  key: string;
  name: string;
  effect: string;
  description: string;
}

export interface HeroState {
  level: number;
  xp: number;
  xpIntoLevel: number;
  xpToNextLevel: number | null;
  maxHp: number;
  skills: HeroSkillState[];
}

/** 已捕获的发音怪 */
export interface ConqueredMonster {
  phonemeId: number;
  symbol: string;
  type: string;
  spriteName: string | null;
  spriteEmoji: string | null;
  spriteIntro: string | null;
  monsterSprite: string | null;
  region: string;
  mastery: number;
  masteryLevel: number;
  battleCount: number;
  soundBlocks: number;
  tamed: boolean;
}

/** 大陆区域解锁状态（区域名/图标由前端 i18n 决定，见 regions.ts 常量镜像）。 */
export interface RegionState {
  key: string;
  order: number;
  unlockAtConquered: number;
  unlocked: boolean;
}

/** GET /api/forest — 据点/勇者状态 */
export interface ForestResponse {
  hero: HeroState;
  materials: number;
  conqueredCount: number;
  totalMonsters: number;
  monsters: ConqueredMonster[];
  regions: RegionState[];
}

// =====================
// Catch — POST /api/catch/result · POST /api/catch/tame
// =====================
export type CatchTier = 1 | 2 | 3;

export interface CatchResultRequest {
  phonemeId: number;
  tier: CatchTier;
  correct: boolean;
  isFirstCatch?: boolean;
  /** S11: 剩余倒计时 >50% 时答对,服务端叠加快答加成(受再遇每日上限同一约束)。 */
  fastAnswer?: boolean;
}

export interface CatchResultResponse {
  correct: boolean;
  firstCatch: boolean;
  isReencounter: boolean;
  rewardCapped: boolean;
  soundBlocksEarned: number;
  soundBlocks: number;
  mastery: number;
  masteryLevel: number;
  isCollected: boolean;
  battleCount: number;
  newAchievements: Array<{ key: string; name: string; reward: number }>;
}

export interface CatchTameRequest {
  phonemeId: number;
}

export interface CatchTameResponse {
  soundBlocksEarned: number;
  soundBlocks: number;
  tamed: true;
}

// =====================
// Daily Quests
// =====================
export interface DailyQuestItem {
  questKey: string;
  progress: number;
  target: number;
  completed: boolean;
}

export interface DailyQuestsResponse {
  quests: DailyQuestItem[];
  allCompleted: boolean;
}

// =====================
// Achievements
// =====================
export interface AchievementItem {
  key: string;
  name: string;
  condition: string;
  reward: number;
  hidden: boolean;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface AchievementsResponse {
  achievements: AchievementItem[];
  total: number;
  unlockedCount: number;
}

// =====================
// Store
// =====================
export interface StoreItemData {
  id: number;
  key: string;
  name: string;
  type: "decoration" | "chest" | "game_ticket" | "blueprint" | "skill";
  price: number;
  forestLevel: number;
  canBuy: boolean;
}

export interface StoreResponse {
  items: StoreItemData[];
  starEnergy: number;
  forestLevel: number;
}

export interface BuyResponse {
  success: boolean;
  message: string;
  newBalance: number;
}

export interface ChestOpenResponse {
  success: boolean;
  message: string;
  reward?: {
    energy: number;
    description: string;
  };
}

// =====================
// Enhanced Progress
// =====================
export interface EnergyResult {
  source: string;
  earned: number;
}

export interface UserPhonemeState {
  learnCount: number;
  mastery: number;
  isCollected: boolean;
  masteryLevel: number;
  battleCount: number;
}

export interface EnhancedProgressResponse {
  id: number;
  userId: number;
  phonemeId: number;
  status: string;
  mastery: number;
  updatedAt: string;
  userPhoneme: UserPhonemeState;
  energy: EnergyResult[];
  newAchievements: Array<{ key: string; name: string; reward: number }>;
}

// =====================
// Base — GET /api/base · POST /api/base/forge
// PATCH/DELETE /api/base/builds/:id
// =====================
export interface BaseSoundBlock {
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
  region: string;
}

export interface BaseRecipe {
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

export interface BaseOrderItem {
  id: number;
  wordId: number;
  word: string;
  meaning: string;
  status: "pending" | "delivered";
  rewardBlocks: number;
}

export interface BaseResponse {
  soundBlocks: BaseSoundBlock[];
  recipes: BaseRecipe[];
  builds: BaseBuildItem[];
  order: BaseOrderItem | null;
}

export type DeliverOrderFailReason = "no_order" | "already_delivered" | "not_built";

export type DeliverOrderResponse =
  | { ok: true; rewardBlocks: number; soundBlocks: BaseSoundBlock[] }
  | { ok: false; reason: DeliverOrderFailReason };

export interface ForgeRequest {
  wordId: number;
  attemptedPhonemeIds: number[];
  gridX: number;
  gridY: number;
}

export type ForgeFailReason = "not_a_recipe" | "wrong_order" | "insufficient_blocks" | "grid_occupied";

export interface ForgeSuccessResponse {
  ok: true;
  build: BaseBuildItem;
  soundBlocks: BaseSoundBlock[];
}

export interface ForgeFailureResponse {
  ok: false;
  reason: ForgeFailReason;
  wrongIndex?: number;
  missingPhonemeId?: number;
}

export type ForgeResponse = ForgeSuccessResponse | ForgeFailureResponse;

export interface MoveBuildRequest {
  gridX: number;
  gridY: number;
}

export type MoveBuildResponse =
  | { ok: true; build: { id: number; gridX: number; gridY: number } }
  | { ok: false; reason: "grid_occupied" };

export interface RecallBuildResponse {
  ok: true;
  soundBlocks: BaseSoundBlock[];
}

// =====================
// Speech — POST /api/speech/evaluate (S12)
// =====================
export interface SpeechEvaluateResponse {
  available: boolean;
  overall?: number;
  phonemeScore?: number;
  stars?: 0 | 1 | 2 | 3;
  comment?: string;
  word?: string;
}

// =====================
// Battle — GET /api/battle/today · POST /api/battle/settle (S14)
// =====================
export interface BattleTodayResponse {
  day: string;
  bossMaxHp: number;
  bossHp: number;
  damageDealt: number;
  wonToday: boolean;
  victories: number;
  caughtCount: number;
  legion: Array<{ buildId: number; wordId: number; word: string }>;
  phonemePool: Array<{ phonemeId: number; symbol: string; mastery: number }>;
}

export interface BattleSettleResponse {
  bossMaxHp: number;
  bossHp: number;
  damageDealt: number;
  victories: number;
  justWon: boolean;
  firstVictoryBonus: { phonemeId: number; blocks: number } | null;
  rewards: Array<{
    phonemeId: number;
    correct: boolean;
    blocksEarned: number;
    mastery: number;
    masteryLevel: number;
    rewardCapped: boolean;
  }>;
}

// Error
export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}
