import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getStats } from "../api/stats";
import type { StatsResponse } from "../types/api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; stats: StatsResponse };

export function ReviewPage() {
  const t = useT();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const stats = await getStats();
      setLoadState({ status: "success", stats });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Loading ──────────────────────────────────────────
  if (loadState.status === "loading") {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 w-48 bg-gray-200 rounded-xl" />
        <div className="h-6 w-72 bg-gray-100 rounded-lg" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-2xl" />
        ))}
      </div>
    );
  }

  // ─── Error ────────────────────────────────────────────
  if (loadState.status === "error") {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
        <span className="text-5xl">😵</span>
        <h2 className="text-xl font-bold text-gray-700">{t("error.oops")}</h2>
        <p className="text-gray-400">{loadState.message}</p>
        <button
          type="button"
          onClick={fetchData}
          className="px-6 py-3 rounded-2xl bg-primary-500 text-white text-lg font-bold
                     hover:bg-primary-600 active:scale-95 transition-all"
        >
          {t("error.tryAgain")}
        </button>
      </div>
    );
  }

  // ─── Success ──────────────────────────────────────────
  const { stats } = loadState;
  const mistakes = stats.recentMistakes;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-primary-600">{t("review.title")}</h1>
        <p className="text-gray-500 text-lg mt-1">{t("review.subtitle")}</p>
      </div>

      {mistakes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
          <span className="text-6xl">🌟</span>
          <p className="text-lg font-bold text-gray-500 mt-4">{t("review.empty")}</p>
          <p className="text-sm text-gray-400 mt-1">{t("review.emptyHint")}</p>
          <Link
            to="/practice"
            className="mt-4 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl text-lg font-semibold hover:bg-primary-600 transition-colors"
          >
            {t("nav.practice")}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {mistakes.map((mistake) => (
            <Link
              key={mistake.phonemeId}
              to={`/learn/phoneme/${mistake.phonemeId}`}
              className="block bg-white rounded-2xl border border-gray-200 p-5
                         hover:border-red-300 hover:shadow-md active:scale-[0.98]
                         transition-all duration-150"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-bold text-red-500 font-display">
                    {mistake.symbol}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">
                      {t("review.errorCount")}: {mistake.count}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {t("review.lastError")}: {mistake.lastError}
                    </p>
                  </div>
                </div>
                <span className="text-gray-300 text-xl">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
