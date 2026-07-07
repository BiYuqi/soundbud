import { useNavigate } from "react-router-dom";
import type { PhonemeBreakdownItem } from "../../types/api";
import { useT } from "../../i18n/I18nContext";

interface PhonemeBreakdownProps {
  word: string;
  breakdown: PhonemeBreakdownItem[];
}

/** Phoneme color palette — consistent per phoneme type for visual grouping */
const PHONEME_COLORS = [
  "bg-amber-100 text-amber-700 border-amber-300",
  "bg-emerald-100 text-emerald-700 border-emerald-300",
  "bg-sky-100 text-sky-700 border-sky-300",
  "bg-rose-100 text-rose-700 border-rose-300",
  "bg-violet-100 text-violet-700 border-violet-300",
  "bg-orange-100 text-orange-700 border-orange-300",
  "bg-teal-100 text-teal-700 border-teal-300",
  "bg-pink-100 text-pink-700 border-pink-300",
];

function pickColor(index: number): string {
  return PHONEME_COLORS[index % PHONEME_COLORS.length];
}

export function PhonemeBreakdown({ word, breakdown }: PhonemeBreakdownProps) {
  const t = useT();
  const navigate = useNavigate();

  if (breakdown.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Full word display */}
      <div className="text-center">
        <h3 className="text-3xl font-extrabold text-gray-800 tracking-wide">
          {word}
        </h3>
      </div>

      {/* Breakdown: letter → phoneme mapping */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          {t("word.breakdown")}
        </p>
        <div className="flex flex-wrap items-center gap-2 justify-center">
          {breakdown.map((item, idx) => (
            <button
              key={`${item.phonemeId}-${idx}`}
              type="button"
              onClick={() => navigate(`/learn/phoneme/${item.phonemeId}`)}
              className={`inline-flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl
                          border-2 transition-all duration-200 cursor-pointer
                          hover:shadow-md hover:-translate-y-0.5 active:scale-95
                          focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200
                          ${pickColor(idx)}`}
              title={`${item.letter} → ${item.phoneme}`}
            >
              {/* Letter */}
              <span className="text-lg font-bold leading-tight">{item.letter}</span>
              {/* Phoneme symbol */}
              <span className="text-xs font-semibold opacity-80 leading-tight">
                {item.phoneme}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
