import type { PhonemeListItem } from "../../types/api";
import { PhonemeCard } from "./PhonemeCard";

interface PhonemeGridProps {
  phonemes: PhonemeListItem[];
  isLoading: boolean;
}

export function PhonemeGrid({ phonemes, isLoading }: PhonemeGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-200 bg-white p-4 min-h-[120px] animate-pulse"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-2/3 h-8 bg-gray-100 rounded-lg" />
              <div className="w-1/2 h-4 bg-gray-50 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (phonemes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-6xl mb-4">🔍</span>
        <p className="text-xl font-bold text-gray-700 mb-1">No phonemes found</p>
        <p className="text-gray-400">Try selecting a different category</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
      {phonemes.map((phoneme) => (
        <PhonemeCard key={phoneme.id} phoneme={phoneme} />
      ))}
    </div>
  );
}
