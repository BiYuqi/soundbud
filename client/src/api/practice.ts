import { updateSave } from "../storage/save-store";
import { generateQuestions as generate, submitAnswers as submit } from "../services/practice-service";
import type { PracticeQuestion, PracticeSubmitResult, PracticeType } from "../types/api";

export interface GenerateParams {
  type: PracticeType;
  count: number;
  phonemeIds?: number[];
}

export interface SubmitParams {
  type: PracticeType;
  answers: Array<{
    questionId: string;
    selectedId: string;
    correct: boolean;
    timeMs: number;
    correctId: string;
  }>;
}

export async function generateQuestions(params: GenerateParams): Promise<{ questions: PracticeQuestion[] }> {
  return { questions: generate(params) };
}

export async function submitAnswers(data: SubmitParams): Promise<PracticeSubmitResult> {
  return updateSave((save) => submit(save, data));
}
