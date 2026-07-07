import { useNavigate } from "react-router-dom";
import type { PhonemeDetailWord } from "../../types/api";
import { useT } from "../../i18n/I18nContext";
import { AudioPlayer } from "./AudioPlayer";

interface RelatedWordsProps {
  words: PhonemeDetailWord[];
}

export function RelatedWords({ words }: RelatedWordsProps) {
  const t = useT();
  const navigate = useNavigate();

  if (words.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
        <span>📝</span>
        <span>
          {t("detail.words")} ({words.length})
        </span>
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {words.map((w) => (
          <div
            key={w.id}
            className="flex flex-col bg-white border border-gray-200 rounded-xl
                       p-3 transition-all duration-200 hover:shadow-md hover:border-primary-300
                       hover:-translate-y-0.5"
          >
            <button
              type="button"
              onClick={() => navigate(`/learn/word/${w.id}`)}
              className="flex flex-col items-center gap-1.5 cursor-pointer
                         focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200
                         rounded-lg"
            >
              {/* Word image / emoji */}
              <span className="text-3xl" aria-hidden="true">
                {w.image ?? "📖"}
              </span>
              {/* Word text */}
              <span className="text-base font-bold text-gray-800">{w.word}</span>
              {/* Phonetic */}
              {w.phonetic && (
                <span className="text-xs text-primary-400 font-mono">{w.phonetic}</span>
              )}
              {/* Meaning */}
              <span className="text-xs text-gray-400">{w.meaning}</span>
            </button>
            {/* Audio */}
            {w.audio && (
              <div className="mt-2 flex justify-center">
                <AudioPlayer audioUrl={w.audio} compact />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
