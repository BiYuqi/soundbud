import { useT } from "../../i18n/I18nContext";
import type { MatchQuestion as MatchQuestionType } from "../../types/api";

interface MatchQuestionProps {
  question: MatchQuestionType;
  onAnswer: (selectedId: string) => void;
  disabled: boolean;
}

export function MatchQuestion({ question, onAnswer, disabled }: MatchQuestionProps) {
  const t = useT();

  return (
    <div className="space-y-6">
      {/* Word prompt */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-500 mb-2">
          {t("practice.matchPrompt")}
        </p>
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl border-2 border-amber-200 p-6 inline-block min-w-[200px]">
          <span className="text-5xl font-bold text-amber-600 font-display">
            {question.word}
          </span>
          <p className="text-lg text-gray-500 mt-2">{question.meaning}</p>
        </div>
      </div>

      {/* Options */}
      <p className="text-center text-sm font-medium text-gray-400">
        {t("practice.matchHint")}
      </p>
      <div className="grid grid-cols-2 gap-4">
        {question.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onAnswer(opt.id)}
            disabled={disabled}
            className="bg-white rounded-2xl border-2 border-gray-200 p-6 text-center
                       hover:border-fun-sky hover:bg-sky-50 hover:shadow-md
                       active:scale-95 transition-all duration-150
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-4xl font-bold text-fun-sky font-display">
              {opt.symbol}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
