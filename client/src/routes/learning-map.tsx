import { useState, useEffect, useMemo } from "react";
import { getPhonemes } from "../api/phonemes";
import type { PhonemeListItem } from "../types/api";
import { CategoryTabs } from "../components/phoneme/CategoryTabs";
import { PhonemeGrid } from "../components/phoneme/PhonemeGrid";
import { CategoryProgress } from "../components/phoneme/CategoryProgress";

export function LearningMapPage() {
  const [phonemes, setPhonemes] = useState<PhonemeListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeType, setActiveType] = useState("all");
  const [activeSubtype, setActiveSubtype] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getPhonemes();
        if (!cancelled) {
          setPhonemes(data.phonemes);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const message =
            err && typeof err === "object" && "error" in err
              ? (err as { error: { message: string } }).error.message
              : "Failed to load phonemes";
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPhonemes = useMemo(() => {
    if (activeType === "all") return phonemes;
    return phonemes.filter(
      (p) =>
        p.type === activeType &&
        (activeSubtype ? p.subtype === activeSubtype : true),
    );
  }, [phonemes, activeType, activeSubtype]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-primary-600">Learning Map</h1>
        <p className="text-gray-500 text-lg mt-1">
          Explore all 44 English phonemes! Tap a card to start learning.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-center">
          <span className="text-4xl mb-2 block">⚠️</span>
          <p className="text-lg font-bold text-red-600 mb-1">Oops! Something went wrong</p>
          <p className="text-sm text-red-400 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Progress stats (always visible after load, even if empty) */}
      {!error && !isLoading && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h2 className="text-lg font-bold text-gray-700 mb-3">📊 Learning Progress</h2>
          <CategoryProgress phonemes={phonemes} />
        </div>
      )}

      {/* Category tabs */}
      {!error && (
        <CategoryTabs
          activeType={activeType}
          activeSubtype={activeSubtype}
          onTypeChange={setActiveType}
          onSubtypeChange={setActiveSubtype}
        />
      )}

      {/* Phoneme grid */}
      {!error && (
        <PhonemeGrid phonemes={filteredPhonemes} isLoading={isLoading} />
      )}
    </div>
  );
}
