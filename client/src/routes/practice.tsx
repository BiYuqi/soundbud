import { useState, useEffect, useRef } from "react";
import { useT } from "../i18n/I18nContext";
import { usePracticeSession } from "../hooks/usePracticeSession";
import { ListenQuestion } from "../components/practice/ListenQuestion";
import { MatchQuestion } from "../components/practice/MatchQuestion";
import { SpellQuestion } from "../components/practice/SpellQuestion";
import { MinimalQuestion } from "../components/practice/MinimalQuestion";
import { ResultsScreen } from "../components/practice/ResultsScreen";
import { ConfettiBurst } from "../components/practice/ConfettiBurst";
import { playCelebrationSound } from "../audio/celebration-sound";
import type { PracticeType, PracticeQuestion } from "../types/api";

const QUESTION_COUNT = 10;

interface ModeCard {
  type: PracticeType;
  icon: string;
  labelKey: string;
  descKey: string;
  gradient: string;
}

const MODES: ModeCard[] = [
  {
    type: "listen",
    icon: "🎯",
    labelKey: "practice.listenMatch",
    descKey: "practice.listenDesc",
    gradient: "from-amber-50 to-orange-50 border-amber-200 hover:border-amber-400",
  },
  {
    type: "match",
    icon: "🔤",
    labelKey: "practice.matchMode",
    descKey: "practice.matchDesc",
    gradient: "from-sky-50 to-blue-50 border-sky-200 hover:border-sky-400",
  },
  {
    type: "spell",
    icon: "✍️",
    labelKey: "practice.spellIt",
    descKey: "practice.spellDesc",
    gradient: "from-green-50 to-emerald-50 border-green-200 hover:border-green-400",
  },
  {
    type: "minimal",
    icon: "👯",
    labelKey: "practice.minimalPairs",
    descKey: "practice.minimalDesc",
    gradient: "from-purple-50 to-pink-50 border-purple-200 hover:border-purple-400",
  },
];

function renderQuestion(
  question: PracticeQuestion,
  onAnswer: (id: string) => void,
  disabled: boolean,
) {
  switch (question.type) {
    case "listen":
      return <ListenQuestion question={question} onAnswer={onAnswer} disabled={disabled} />;
    case "match":
      return <MatchQuestion question={question} onAnswer={onAnswer} disabled={disabled} />;
    case "spell":
      return <SpellQuestion question={question} onAnswer={onAnswer} disabled={disabled} />;
    case "minimal":
      return <MinimalQuestion question={question} onAnswer={onAnswer} disabled={disabled} />;
  }
}

export function PracticePage() {
  const t = useT();
  const { state, startSession, submitAnswer, nextQuestion, reset } = usePracticeSession();
  const {
    status,
    practiceType,
    questions,
    currentIndex,
    lastAnswerCorrect,
    lastCorrectId,
    attempts,
    result,
    error,
  } = state;

  const question = questions[currentIndex];
  const isFeedback = status === "feedback";
  const isFinished = status === "finished";
  const isIdle = status === "idle";
  const isRetry = status === "active" && lastAnswerCorrect === false;

  // Confetti trigger on correct answer
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const prevCorrectRef = useRef(-1);
  // Reset on new session
  useEffect(() => {
    if (status === "active" && currentIndex === 0) {
      prevCorrectRef.current = -1;
    }
  }, [status, currentIndex]);
  useEffect(() => {
    if (isFeedback && lastAnswerCorrect && currentIndex > prevCorrectRef.current) {
      prevCorrectRef.current = currentIndex;
      setConfettiTrigger((c) => c + 1);
      playCelebrationSound();
    }
  }, [isFeedback, lastAnswerCorrect, currentIndex]);

  // ─── Idle: Mode selector ──────────────────────────────
  if (isIdle) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-primary-600">{t("practice.title")}</h1>
        <p className="text-gray-500 text-lg">{t("practice.subtitle")}</p>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-500 text-center">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MODES.map((mode) => (
            <button
              key={mode.type}
              type="button"
              onClick={() => startSession(mode.type, QUESTION_COUNT)}
              className={`bg-gradient-to-br ${mode.gradient} rounded-2xl border-2 p-6 text-left
                         hover:shadow-lg active:scale-[0.98] transition-all duration-150`}
            >
              <span className="text-3xl">{mode.icon}</span>
              <h3 className="text-lg font-bold mt-3">{t(mode.labelKey)}</h3>
              <p className="text-sm text-gray-500 mt-1">{t(mode.descKey)}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── Loading ──────────────────────────────────────────
  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <span className="text-5xl animate-bounce">🎵</span>
        <p className="text-lg text-gray-400 font-semibold">{t("practice.loading")}</p>
      </div>
    );
  }

  // ─── Finished: Results ────────────────────────────────
  if (isFinished && result && practiceType) {
    return (
      <div className="max-w-lg mx-auto">
        <h1 className="text-3xl font-bold text-primary-600 text-center mb-2">
          {t("practice.results")}
        </h1>
        <ResultsScreen
          result={result}
          practiceType={practiceType}
          onRetry={() => startSession(practiceType, QUESTION_COUNT)}
          onBackToModes={reset}
        />
      </div>
    );
  }

  // ─── Active / Feedback: Question display ──────────────
  const currentQuestion = question!;
  const questionNumber = currentIndex + 1;
  const progressPct = Math.round((currentIndex / questions.length) * 100);

  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header: progress + question number */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-gray-400 font-semibold">
          <span>
            {t("practice.question")} {questionNumber}/{questions.length}
          </span>
          <div className="flex items-center gap-3">
            <span>{practiceType && t(`practice.${practiceType === "listen" ? "listenMatch" : practiceType === "match" ? "matchMode" : practiceType === "spell" ? "spellIt" : "minimalPairs"}`)}</span>
            <button
              type="button"
              onClick={reset}
              className="px-3 py-1 rounded-full bg-gray-100 text-gray-400 text-xs font-bold
                         hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
            >
              ✕ {t("practice.exit")}
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-400 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm relative overflow-visible">
        <ConfettiBurst trigger={confettiTrigger} />
        {renderQuestion(currentQuestion, submitAnswer, isFeedback)}
      </div>

      {/* Retry hint — first wrong attempt, still active */}
      {isRetry && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-center animate-shake">
          <span className="text-3xl">🤔</span>
          <p className="text-lg font-bold text-amber-600 mt-1">{t("practice.tryAgainHint")}</p>
          <p className="text-xs text-amber-400 mt-0.5">{t("practice.oneMoreChance")}</p>
        </div>
      )}

      {/* Feedback */}
      {isFeedback && (
        <div
          className={`rounded-2xl border-2 p-5 text-center space-y-3 animate-pop-in ${
            lastAnswerCorrect
              ? "bg-green-50 border-green-300"
              : "bg-red-50 border-red-300 animate-shake"
          }`}
        >
          <span className="text-5xl">{lastAnswerCorrect ? "🎉" : "😅"}</span>
          <p
            className={`text-xl font-bold ${
              lastAnswerCorrect ? "text-green-600" : "text-red-500"
            }`}
          >
            {lastAnswerCorrect ? t("practice.correct") : t("practice.wrong")}
          </p>
          {!lastAnswerCorrect && lastCorrectId && (
            <p className="text-sm text-gray-500">
              正确答案：
              <span className="text-2xl font-bold text-green-600 font-display ml-1">
                {currentQuestion.options.find((o) => o.id === lastCorrectId)?.symbol ?? lastCorrectId}
              </span>
            </p>
          )}
          <button
            type="button"
            onClick={nextQuestion}
            className="px-8 py-3 rounded-2xl bg-white border-2 border-gray-200 text-gray-700 text-lg font-bold
                       hover:bg-gray-50 hover:border-gray-300 active:scale-95 transition-all"
          >
            {questionNumber >= questions.length
              ? t("practice.results")
              : t("practice.nextQuestion")}{" "}
            →
          </button>
        </div>
      )}
    </div>
  );
}
