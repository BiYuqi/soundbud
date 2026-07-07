import { api } from "./client";
import type { PracticeQuestion, PracticeSubmitResult } from "../types/api";

export interface GenerateParams {
  type: string;
  count: number;
  phonemeIds?: number[];
}

export interface SubmitParams {
  type: string;
  answers: Array<{
    questionId: string;
    selectedId: string;
    correct: boolean;
    timeMs: number;
  }>;
}

export function generateQuestions(params: GenerateParams): Promise<{ questions: PracticeQuestion[] }> {
  return api.post("/practice/generate", params);
}

export function submitAnswers(data: SubmitParams): Promise<PracticeSubmitResult> {
  return api.post("/practice/submit", data);
}
