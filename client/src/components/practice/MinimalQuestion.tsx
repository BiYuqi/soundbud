import { useT } from "../../i18n/I18nContext";
import { AudioPlayer } from "../phoneme/AudioPlayer";
import type { MinimalQuestion as MinimalQuestionType } from "../../types/api";

interface MinimalQuestionProps {
  question: MinimalQuestionType;
  onAnswer: (selectedId: string) => void;
  disabled: boolean;
}

export function MinimalQuestion({ question, onAnswer, disabled }: MinimalQuestionProps) {
  const t = useT();

  return (
    <div className="space-y-6">
      {/* Audio prompt */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-500 mb-4">
          {t("practice.minimalPrompt")}
        </p>
        <div className="flex justify-center">
          <AudioPlayer audioUrl={question.audioUrl} />
        </div>
      </div>

      {/* Word pair display */}
      <div className="flex justify-center gap-6">
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-200 p-4 text-center min-w-[140px]">
          <span className="text-3xl font-bold text-purple-600 font-display">
            {question.wordA.word}
          </span>
          <p className="text-lg text-purple-400 mt-1 font-display">
            {question.wordA.phonemeSymbol}
          </p>
        </div>
        <div className="flex items-center text-2xl text-gray-300 font-bold">VS</div>
        <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border-2 border-pink-200 p-4 text-center min-w-[140px]">
          <span className="text-3xl font-bold text-pink-600 font-display">
            {question.wordB.word}
          </span>
          <p className="text-lg text-pink-400 mt-1 font-display">
            {question.wordB.phonemeSymbol}
          </p>
        </div>
      </div>

      {/* Options — which phoneme did you hear? */}
      <p className="text-center text-sm font-medium text-gray-400">
        {t("practice.minimalHint")}
      </p>
      <div className="grid grid-cols-2 gap-4">
        {question.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onAnswer(opt.id)}
            disabled={disabled}
            className="bg-white rounded-2xl border-2 border-gray-200 p-6 text-center
                       hover:border-purple-400 hover:bg-purple-50 hover:shadow-md
                       active:scale-95 transition-all duration-150
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-4xl font-bold text-purple-600 font-display">
              {opt.symbol}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
