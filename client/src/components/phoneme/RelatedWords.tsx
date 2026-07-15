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
    <div className="flex min-h-0 flex-1 flex-col">
      <h2 className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-land-700">
        <span>📝</span>
        <span>
          {t("detail.words")} ({words.length})
        </span>
      </h2>
      <div className="flex min-h-0 flex-1 flex-wrap content-start gap-2 overflow-y-auto pr-0.5">
        {words.map((w) => (
          <div
            key={w.id}
            className="flex items-center gap-1.5 rounded-lg border border-gray-100 bg-white
                       px-2.5 py-1.5 transition-colors duration-200 hover:border-primary-300"
          >
            <button
              type="button"
              onClick={() => navigate(`/collection/word/${w.id}`)}
              className="flex cursor-pointer items-center gap-1.5 text-left
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-200
                         rounded-lg"
            >
              <span className="text-base" aria-hidden="true">
                {w.image ?? "📖"}
              </span>
              <span className="text-sm font-bold text-gray-800">{w.word}</span>
              {w.phonetic && (
                <span className="font-mono text-[10px] text-primary-400">{w.phonetic}</span>
              )}
              <span className="text-[10px] text-gray-400">{w.meaning}</span>
            </button>
            {w.audio && <AudioPlayer audioUrl={w.audio} size="sm" />}
          </div>
        ))}
      </div>
    </div>
  );
}
