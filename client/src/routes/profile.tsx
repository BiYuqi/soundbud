import { useState, useEffect, useCallback } from "react";
import { useT } from "../i18n/I18nContext";
import { useAuth } from "../context/AuthContext";
import { getProgress } from "../api/progress";
import type { ProgressResponse } from "../types/api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; progress: ProgressResponse };

export function ProfilePage() {
  const t = useT();
  const { user } = useAuth();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const progress = await getProgress();
      setLoadState({ status: "success", progress });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-primary-600">{t("nav.profile")}</h1>

      {/* User Info */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
        <span className="text-6xl">{user?.avatar ?? "👤"}</span>
        <h2 className="text-2xl font-bold text-gray-800 mt-3">
          {user?.nickname ?? t("profile.guest")}
        </h2>
        <p className="text-sm text-gray-400 mt-1">{t("profile.myProfile")}</p>
      </div>

      {/* Progress Summary */}
      {loadState.status === "loading" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse space-y-4">
          <div className="h-4 w-32 bg-gray-200 rounded-lg" />
          <div className="h-3 bg-gray-100 rounded-full" />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl" />
            ))}
          </div>
        </div>
      )}

      {loadState.status === "error" && (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-5 text-center">
          <p className="text-red-500 font-semibold">{loadState.message}</p>
          <button
            type="button"
            onClick={fetchData}
            className="mt-2 text-sm text-red-400 underline"
          >
            {t("error.tryAgain")}
          </button>
        </div>
      )}

      {loadState.status === "success" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-700 mb-4">
            {t("profile.overallProgress")}
          </h3>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-gray-500">
                {t("profile.overallProgress")}
              </span>
              <span className="text-xs font-bold text-gray-500">
                {loadState.progress.summary.completed}/{loadState.progress.summary.total}
              </span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-400 rounded-full transition-all duration-500"
                style={{
                  width: `${loadState.progress.summary.total > 0
                    ? Math.round((loadState.progress.summary.completed / loadState.progress.summary.total) * 100)
                    : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Status breakdown */}
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {loadState.progress.summary.completed}
              </p>
              <p className="text-xs text-gray-400">{t("status.completed")}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-500">
                {loadState.progress.summary.learning}
              </p>
              <p className="text-xs text-gray-400">{t("status.learning")}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-300">
                {loadState.progress.summary.notStarted}
              </p>
              <p className="text-xs text-gray-400">{t("status.not_started")}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
