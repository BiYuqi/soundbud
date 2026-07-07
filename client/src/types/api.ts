// Auth
export interface UserResponse {
  id: number;
  nickname: string;
  avatar: string | null;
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
  description: string;
  difficulty: number;
  audioUrl: string | null;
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
  image: string | null;
  audioUrl: string | null;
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
  audioUrl: string;
}

export interface WordDetail {
  id: number;
  word: string;
  meaning: string;
  image: string | null;
  audioUrl: string | null;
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

// Practice
export interface PracticeQuestion {
  id: string;
  type: string;
  prompt: Record<string, unknown>;
  options: Array<{ id: string; [key: string]: unknown }>;
  correctId: string;
}

export interface PracticeSubmitResult {
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeMs: number;
  mistakes: Array<{
    questionId: string;
    phonemeId?: number;
    yourAnswer: string;
    correctAnswer: string;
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
}

// Error
export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}
