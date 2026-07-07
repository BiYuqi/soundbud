import { useT } from "../../i18n/I18nContext";
import type { PracticeSubmitResult, PracticeType } from "../../types/api";

interface ResultsScreenProps {
  result: PracticeSubmitResult;
  practiceType: PracticeType;
  onRetry: () => void;
  onBackToModes: () => void;
}

function getEmoji(score: number): string {
  if (score === 100) return "🏆";
  if (score >= 80) return "🌟";
  if (score >= 60) return "👍";
  return "💪";
}

function getMessage(score: number, t: (key: string) => string): string {
  if (score === 100) return t("practice.perfect");
  if (score >= 80) return t("practice.greatJob");
  if (score >= 60) return t("practice.goodEffort");
  return t("practice.keepPracticing");
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${remainingSeconds}s`;
}

export function ResultsScreen({ result, practiceType, onRetry, onBackToModes }: ResultsScreenProps) {
  const t = useT();

  const typeLabels: Record<PracticeType, string> = {
    listen: t("practice.listenMatch"),
    match: t("practice.matchMode"),
    spell: t("practice.spellIt"),
    minimal: t("practice.minimalPairs"),
  };

  return (
    <div className="space-y-6">
      {/* Score hero */}
      <div className="text-center">
        <span className="text-7xl">{getEmoji(result.score)}</span>
        <h2 className="text-2xl font-bold text-gray-800 mt-3">
          {getMessage(result.score, t)}
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {typeLabels[practiceType]}
        </p>
      </div>

      {/* Score circle */}
      <div className="flex justify-center">
        <div className="w-36 h-36 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex flex-col items-center justify-center shadow-lg shadow-primary-200">
          <span className="text-4xl font-extrabold text-white">{result.score}</span>
          <span className="text-sm text-primary-100 font-semibold">
            {result.correct}/{result.total} {t("practice.scoreLabel")}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
          <span className="text-2xl">✅</span>
          <p className="text-2xl font-bold text-green-600">{result.correct}</p>
          <p className="text-xs text-gray-400">{t("practice.correctCount")}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
          <span className="text-2xl">⏱️</span>
          <p className="text-2xl font-bold text-amber-600">{formatTime(result.timeMs)}</p>
          <p className="text-xs text-gray-400">{t("practice.time")}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
          <span className="text-2xl">📊</span>
          <p className="text-2xl font-bold text-primary-600">{result.total}</p>
          <p className="text-xs text-gray-400">{t("practice.questionsCount")}</p>
        </div>
      </div>

      {/* Mistakes */}
      {result.mistakes.length > 0 && (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-5">
          <h3 className="text-lg font-bold text-red-600 mb-3">
            {t("practice.mistakes")} ({result.mistakes.length})
          </h3>
          <div className="space-y-2">
            {result.mistakes.map((m, i) => (
              <div
                key={m.questionId}
                className="flex items-center gap-3 bg-white rounded-xl p-3 border border-red-100"
              >
                <span className="text-sm font-bold text-red-400 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="text-sm text-gray-600">{t("practice.mistakeItem")}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBackToModes}
          className="flex-1 py-4 rounded-2xl border-2 border-gray-200 text-gray-600 text-lg font-bold
                     hover:bg-gray-50 active:scale-95 transition-all"
        >
          {t("practice.backToModes")}
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="flex-1 py-4 rounded-2xl bg-primary-500 text-white text-lg font-bold
                     shadow-lg shadow-primary-200 hover:bg-primary-600 active:scale-95 transition-all"
        >
          {t("practice.tryAgain")}
        </button>
      </div>
    </div>
  );
}
