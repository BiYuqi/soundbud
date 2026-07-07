import { useT } from "../../i18n/I18nContext";
import type { SpellQuestion as SpellQuestionType } from "../../types/api";

interface SpellQuestionProps {
  question: SpellQuestionType;
  onAnswer: (selectedId: string) => void;
  disabled: boolean;
}

export function SpellQuestion({ question, onAnswer, disabled }: SpellQuestionProps) {
  const t = useT();

  return (
    <div className="space-y-6">
      {/* Word prompt with position highlight */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-500 mb-2">
          {t("practice.spellPrompt")}
        </p>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl border-2 border-green-200 p-6 inline-block min-w-[200px]">
          <span className="text-5xl font-bold text-green-600 font-display">
            {question.word}
          </span>
          <p className="text-lg text-gray-500 mt-2">{question.meaning}</p>
        </div>
        <p className="text-sm text-gray-400 mt-3">
          {t("practice.spellHintPrefix")} {question.position + 1} {t("practice.spellHintSuffix")}
        </p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-4">
        {question.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onAnswer(opt.id)}
            disabled={disabled}
            className="bg-white rounded-2xl border-2 border-gray-200 p-6 text-center
                       hover:border-green-400 hover:bg-green-50 hover:shadow-md
                       active:scale-95 transition-all duration-150
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-4xl font-bold text-green-600 font-display">
              {opt.symbol}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
