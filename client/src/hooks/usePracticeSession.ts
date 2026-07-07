import { useReducer, useCallback, useRef } from "react";
import type { PracticeQuestion, PracticeSubmitResult, PracticeType } from "../types/api";
import { generateQuestions, submitAnswers } from "../api/practice";

export type SessionStatus = "idle" | "loading" | "active" | "feedback" | "finished";

export interface AnswerRecord {
  questionId: string;
  selectedId: string;
  correct: boolean;
  timeMs: number;
  correctId: string;
}

export interface SessionState {
  status: SessionStatus;
  practiceType: PracticeType | null;
  questions: PracticeQuestion[];
  currentIndex: number;
  answers: AnswerRecord[];
  questionStartTime: number;
  lastAnswerCorrect: boolean | null;
  lastCorrectId: string | null;
  attempts: number;
  result: PracticeSubmitResult | null;
  error: string | null;
}

type SessionAction =
  | { type: "START_LOADING"; practiceType: PracticeType }
  | { type: "QUESTIONS_LOADED"; questions: PracticeQuestion[] }
  | { type: "ANSWER_QUESTION"; selectedId: string; correct: boolean; correctId: string; timeMs: number }
  | { type: "RETRY" }
  | { type: "NEXT_QUESTION" }
  | { type: "FINISH"; result: PracticeSubmitResult }
  | { type: "RESET" }
  | { type: "SET_ERROR"; error: string };

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "START_LOADING":
      return {
        ...state,
        status: "loading",
        practiceType: action.practiceType,
        error: null,
      };

    case "QUESTIONS_LOADED":
      return {
        ...state,
        status: "active",
        questions: action.questions,
        currentIndex: 0,
        answers: [],
        attempts: 0,
        questionStartTime: Date.now(),
        lastAnswerCorrect: null,
        lastCorrectId: null,
      };

    case "ANSWER_QUESTION": {
      const answer: AnswerRecord = {
        questionId: state.questions[state.currentIndex].questionId,
        selectedId: action.selectedId,
        correct: action.correct,
        timeMs: action.timeMs,
        correctId: action.correctId,
      };
      // First wrong attempt → stay active, give retry
      if (!action.correct && state.attempts === 0) {
        return {
          ...state,
          attempts: 1,
          lastAnswerCorrect: false,
          lastCorrectId: action.correctId,
        };
      }
      // Correct, or second wrong → go to feedback
      return {
        ...state,
        status: "feedback",
        answers: [...state.answers, answer],
        lastAnswerCorrect: action.correct,
        lastCorrectId: action.correctId,
      };
    }

    case "NEXT_QUESTION": {
      const nextIndex = state.currentIndex + 1;
      if (nextIndex >= state.questions.length) {
        return {
          ...state,
          status: "loading",
          currentIndex: nextIndex,
          attempts: 0,
        };
      }
      return {
        ...state,
        status: "active",
        currentIndex: nextIndex,
        attempts: 0,
        questionStartTime: Date.now(),
        lastAnswerCorrect: null,
        lastCorrectId: null,
      };
    }

    case "FINISH":
      return {
        ...state,
        status: "finished",
        result: action.result,
      };

    case "RESET":
      return getInitialState();

    case "SET_ERROR":
      return {
        ...state,
        status: "idle",
        error: action.error,
      };

    default:
      return state;
  }
}

function getInitialState(): SessionState {
  return {
    status: "idle",
    practiceType: null,
    questions: [],
    currentIndex: 0,
    answers: [],
    attempts: 0,
    questionStartTime: 0,
    lastAnswerCorrect: null,
    lastCorrectId: null,
    result: null,
    error: null,
  };
}

export interface PracticeSessionControls {
  state: SessionState;
  startSession: (type: PracticeType, count?: number) => Promise<void>;
  submitAnswer: (selectedId: string) => void;
  nextQuestion: () => Promise<void>;
  reset: () => void;
}

export function usePracticeSession(): PracticeSessionControls {
  const [state, dispatch] = useReducer(sessionReducer, undefined, getInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const startSession = useCallback(async (type: PracticeType, count = 10) => {
    dispatch({ type: "START_LOADING", practiceType: type });
    try {
      const { questions } = await generateQuestions({ type, count });
      if (questions.length === 0) {
        dispatch({ type: "SET_ERROR", error: "No questions available for this practice type." });
        return;
      }
      dispatch({ type: "QUESTIONS_LOADED", questions });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load questions";
      dispatch({ type: "SET_ERROR", error: message });
    }
  }, []);

  const submitAnswer = useCallback((selectedId: string) => {
    const s = stateRef.current;
    const question = s.questions[s.currentIndex];
    const timeMs = Date.now() - s.questionStartTime;
    const correct = selectedId === question.correctId;
    dispatch({
      type: "ANSWER_QUESTION",
      selectedId,
      correct,
      correctId: question.correctId,
      timeMs,
    });
  }, []);

  const nextQuestion = useCallback(async () => {
    const s = stateRef.current;
    const nextIndex = s.currentIndex + 1;

    if (nextIndex >= s.questions.length) {
      // Session complete — submit to server
      dispatch({ type: "NEXT_QUESTION" });
      try {
        const result = await submitAnswers({
          type: s.practiceType!,
          answers: s.answers,
        });
        dispatch({ type: "FINISH", result });
      } catch {
        // Calculate score locally if server fails
        const correctCount = s.answers.filter((a) => a.correct).length;
        const totalTimeMs = s.answers.reduce((sum, a) => sum + a.timeMs, 0);
        const localResult: PracticeSubmitResult = {
          score: Math.round((correctCount / s.answers.length) * 100),
          total: s.answers.length,
          correct: correctCount,
          timeMs: totalTimeMs,
          mistakes: s.answers.filter((a) => !a.correct),
        };
        dispatch({ type: "FINISH", result: localResult });
      }
    } else {
      dispatch({ type: "NEXT_QUESTION" });
    }
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  return { state, startSession, submitAnswer, nextQuestion, reset };
}
