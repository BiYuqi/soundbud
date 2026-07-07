import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getStats } from "../api/stats";
import { getProgress } from "../api/progress";
import { TodayStats } from "../components/stats/TodayStats";
import { WeekActivity } from "../components/stats/WeekActivity";
import { QuickActions } from "../components/stats/QuickActions";
import { RecentActivity } from "../components/stats/RecentActivity";
import type { StatsResponse, ProgressResponse } from "../types/api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; stats: StatsResponse; progress: ProgressResponse };

const ONBOARDING_DISMISSED_KEY = "phono-kids-onboarding-dismissed";

export function DashboardPage() {
  const t = useT();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [onboardingDismissed, setOnboardingDismissed] = useState(
    () => localStorage.getItem(ONBOARDING_DISMISSED_KEY) === "true",
  );

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const [stats, progress] = await Promise.all([getStats(), getProgress()]);
      setLoadState({ status: "success", stats, progress });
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
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-gray-200 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-2xl" />
          ))}
        </div>
        <div className="h-48 bg-gray-100 rounded-2xl" />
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
  const { stats, progress } = loadState;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <h1 className="text-3xl font-bold text-primary-600">
        {t("dashboard.welcome")}
      </h1>

      {/* Onboarding banner — shown when no progress and not dismissed */}
      {!onboardingDismissed && progress.summary.completed === 0 && progress.summary.learning === 0 && (
        <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl border-2 border-primary-200 p-6 text-center animate-pop-in relative">
          <button
            type="button"
            onClick={() => {
              localStorage.setItem(ONBOARDING_DISMISSED_KEY, "true");
              setOnboardingDismissed(true);
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white border border-gray-200
                       text-gray-400 hover:text-gray-600 hover:border-gray-300
                       flex items-center justify-center text-sm font-bold
                       transition-colors cursor-pointer"
            aria-label={t("profile.cancel")}
          >
            ✕
          </button>
          <span className="text-5xl mb-3 block">🚀</span>
          <h2 className="text-xl font-bold text-primary-600">
            {t("dashboard.onboardingTitle")}
          </h2>
          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
            {t("dashboard.onboardingMessage")}
          </p>
          <Link
            to="/learn"
            className="mt-4 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl
                       text-lg font-bold hover:bg-primary-600 active:scale-95 transition-all"
          >
            📚 {t("dashboard.onboardingCTA")}
          </Link>
        </div>
      )}

      {/* Today's Stats */}
      <TodayStats today={stats.today} />

      {/* Quick Actions */}
      <QuickActions lastPhonemeId={stats.lastPhonemeId} />

      {/* Overall Progress */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-700 mb-4">
          {t("learn.progress")}
        </h3>

        {/* Overall bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-600">
              {t("profile.overallProgress")}
            </span>
            <span className="text-xs font-bold text-gray-500">
              {stats.progress.overall.completed}/{stats.progress.overall.total} ({stats.progress.overall.percent}%)
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-400 rounded-full transition-all duration-500"
              style={{ width: `${stats.progress.overall.percent}%` }}
            />
          </div>
        </div>

        {/* Vowels bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-600">
              {t("cat.vowel")}
            </span>
            <span className="text-xs font-bold text-gray-500">
              {stats.progress.vowel.completed}/{stats.progress.vowel.total} ({stats.progress.vowel.percent}%)
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-fun-pink rounded-full transition-all duration-500"
              style={{ width: `${stats.progress.vowel.percent}%` }}
            />
          </div>
        </div>

        {/* Consonants bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-600">
              {t("cat.consonant")}
            </span>
            <span className="text-xs font-bold text-gray-500">
              {stats.progress.consonant.completed}/{stats.progress.consonant.total} ({stats.progress.consonant.percent}%)
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-fun-sky rounded-full transition-all duration-500"
              style={{ width: `${stats.progress.consonant.percent}%` }}
            />
          </div>
        </div>

        {/* Summary breakdown */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{progress.summary.completed}</p>
            <p className="text-xs text-gray-400">{t("status.completed")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-500">{progress.summary.learning}</p>
            <p className="text-xs text-gray-400">{t("status.learning")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-300">{progress.summary.notStarted}</p>
            <p className="text-xs text-gray-400">{t("status.not_started")}</p>
          </div>
        </div>
      </div>

      {/* Week Activity */}
      <WeekActivity weekActivity={stats.weekActivity} />

      {/* Recent Activity */}
      <RecentActivity records={stats.recentRecords} />
    </div>
  );
}
