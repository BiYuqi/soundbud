import { useT } from "../../i18n/I18nContext";
import { AudioPlayer } from "../phoneme/AudioPlayer";
import type { ListenQuestion as ListenQuestionType } from "../../types/api";

interface ListenQuestionProps {
  question: ListenQuestionType;
  onAnswer: (selectedId: string) => void;
  disabled: boolean;
}

export function ListenQuestion({ question, onAnswer, disabled }: ListenQuestionProps) {
  const t = useT();

  return (
    <div className="space-y-6">
      {/* Audio prompt */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-500 mb-4">
          {t("practice.listenPrompt")}
        </p>
        <div className="flex justify-center">
          <AudioPlayer audioUrl={question.audioUrl} />
        </div>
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
                       hover:border-primary-400 hover:bg-primary-50 hover:shadow-md
                       active:scale-95 transition-all duration-150
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-4xl font-bold text-primary-600 font-display">
              {opt.symbol}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
