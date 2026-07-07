import { useNavigate } from "react-router-dom";
import { AudioPlayer } from "./AudioPlayer";

interface WordCardProps {
  word: string;
  meaning: string;
  phonetic: string | null;
  image: string | null;
  audioUrl: string | null;
  phonemes?: Array<{ id: number; symbol: string }>;
  onClick?: () => void;
}

export function WordCard({
  word,
  meaning,
  phonetic,
  image,
  audioUrl,
  phonemes,
  onClick,
}: WordCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-2xl border-2 border-gray-200 p-5
                 transition-all duration-200 hover:border-primary-300 hover:shadow-md"
    >
      {/* Image + Word + Meaning */}
      <div className="flex items-center gap-4">
        {/* Image / Emoji */}
        <span className="text-5xl select-none" aria-hidden="true">
          {image ?? "📖"}
        </span>

        {/* Word info */}
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={onClick ?? (() => {})}
            className="text-left w-full cursor-pointer
                       focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200
                       rounded-lg"
          >
            <h3 className="text-2xl font-extrabold text-gray-800 tracking-wide">
              {word}
            </h3>
            {phonetic && (
              <p className="text-sm text-primary-400 font-mono mt-0.5">{phonetic}</p>
            )}
            <p className="text-sm text-gray-400 mt-0.5">{meaning}</p>
          </button>

          {/* Phoneme tags */}
          {phonemes && phonemes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {phonemes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/learn/phoneme/${p.id}`);
                  }}
                  className="inline-flex items-center px-2 py-0.5 rounded-full
                             bg-primary-50 text-primary-600 text-xs font-semibold
                             border border-primary-200
                             hover:bg-primary-100 transition-colors cursor-pointer
                             focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
                >
                  {p.symbol}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Audio */}
      {audioUrl && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <AudioPlayer audioUrl={audioUrl} />
        </div>
      )}
    </div>
  );
}
