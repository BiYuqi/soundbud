import { useState, useEffect, useCallback } from "react";
import { useT } from "../i18n/I18nContext";
import { useAuth } from "../context/AuthContext";
import { getProgress } from "../api/progress";
import { getStats } from "../api/stats";
import { updateProfile, clearLearningData } from "../api/profile";
import type { ProgressResponse, StatsResponse } from "../types/api";
import { TodayStats } from "../components/stats/TodayStats";
import { WeekActivity } from "../components/stats/WeekActivity";
import { RecentActivity } from "../components/stats/RecentActivity";
import { useSfxMuted } from "../hooks/useSfxMuted";
import { useCountdownSpeed } from "../hooks/useCountdownSpeed";

const AVATARS = ["👤", "👦", "👧", "🧒", "🧑", "🎓"];

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; progress: ProgressResponse; stats: StatsResponse };

export function ProfilePage() {
  const t = useT();
  const { user, setUser } = useAuth();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [sfxMuted, setSfxMuted] = useSfxMuted();
  const [countdownSpeed, setCountdownSpeed] = useCountdownSpeed();

  // Edit state
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Avatar state
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // Clear data state
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const [progress, stats] = await Promise.all([getProgress(), getStats()]);
      setLoadState({ status: "success", progress, stats });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Save nickname ───────────────────────────────────
  const handleSaveNickname = async () => {
    const trimmed = nicknameInput.trim();
    if (!trimmed || trimmed === user?.nickname) {
      setEditingNickname(false);
      return;
    }
    setSaving(true);
    setSaveMessage(null);
    try {
      const result = await updateProfile({ nickname: trimmed });
      setUser(result.user);
      setEditingNickname(false);
      setSaveMessage({ type: "ok", text: t("profile.saved") });
    } catch (err: unknown) {
      const body = err as { error?: { message?: string } };
      setSaveMessage({
        type: "err",
        text: body?.error?.message ?? t("profile.saveFailed"),
      });
    } finally {
      setSaving(false);
    }
  };

  // ─── Save avatar ─────────────────────────────────────
  const handleSelectAvatar = async (avatar: string) => {
    setShowAvatarPicker(false);
    if (avatar === user?.avatar) return;
    try {
      const result = await updateProfile({ avatar });
      setUser(result.user);
    } catch {
      // Silently fail for avatar
    }
  };

  // ─── Clear data ──────────────────────────────────────
  const handleClearData = async () => {
    setClearing(true);
    try {
      await clearLearningData();
      setShowClearConfirm(false);
      await fetchData();
    } catch {
      // Silently fail
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-primary-600">{t("nav.profile")}</h1>

      {/* ── User Info ────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
        {/* Avatar */}
        <button
          type="button"
          onClick={() => setShowAvatarPicker(!showAvatarPicker)}
          className="text-6xl hover:scale-110 transition-transform cursor-pointer"
          aria-label={t("profile.chooseAvatar")}
        >
          {user?.avatar ?? "👤"}
        </button>

        {showAvatarPicker && (
          <div className="flex justify-center gap-3 mt-3 flex-wrap">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => handleSelectAvatar(a)}
                className={`text-3xl p-2 rounded-xl transition-all hover:scale-125 cursor-pointer
                  ${a === (user?.avatar ?? "👤") ? "bg-primary-100 ring-2 ring-primary-400" : "bg-gray-50"}`}
              >
                {a}
              </button>
            ))}
          </div>
        )}

        {/* Username (read-only) */}
        <div className="mt-3">
          <p className="text-xs text-gray-400 mb-1">@{user?.username}</p>
        </div>

        {/* Nickname */}
        {editingNickname ? (
          <div className="mt-1 flex items-center justify-center gap-2">
            <input
              type="text"
              value={nicknameInput}
              onChange={(e) => setNicknameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveNickname();
                if (e.key === "Escape") setEditingNickname(false);
              }}
              className="px-4 py-2 rounded-xl border border-gray-300 text-lg font-bold text-center
                         w-48 focus:outline-none focus:ring-2 focus:ring-primary-300"
              maxLength={20}
              autoFocus
              disabled={saving}
            />
            <button
              type="button"
              onClick={handleSaveNickname}
              disabled={saving}
              className="px-3 py-2 rounded-xl bg-primary-500 text-white text-sm font-bold
                         hover:bg-primary-600 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "…" : t("profile.save")}
            </button>
            <button
              type="button"
              onClick={() => setEditingNickname(false)}
              disabled={saving}
              className="px-3 py-2 rounded-xl border border-gray-200 text-gray-500 text-sm font-bold
                         hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
            >
              {t("profile.cancel")}
            </button>
          </div>
        ) : (
          <div className="mt-1">
            <h2 className="text-2xl font-bold text-gray-800 inline">
              {user?.nickname ?? t("profile.guest")}
            </h2>
            <button
              type="button"
              onClick={() => {
                setNicknameInput(user?.nickname ?? "");
                setSaveMessage(null);
                setEditingNickname(true);
              }}
              className="ml-2 text-sm text-primary-500 hover:text-primary-600 font-semibold cursor-pointer"
            >
              {t("profile.editNickname")}
            </button>
          </div>
        )}

        {/* Save feedback */}
        {saveMessage && (
          <p
            className={`mt-2 text-sm font-semibold ${
              saveMessage.type === "ok" ? "text-green-600" : "text-red-500"
            }`}
          >
            {saveMessage.text}
          </p>
        )}

        <p className="text-sm text-gray-400 mt-1">{t("profile.myProfile")}</p>
      </div>

      {/* ── Progress & Stats ──────────────────────────── */}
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
            className="mt-2 text-sm text-red-400 underline cursor-pointer"
          >
            {t("error.tryAgain")}
          </button>
        </div>
      )}

      {loadState.status === "success" && (
        <>
          {/* Today's Stats(原 dashboard 页内容,S5 并入 profile) */}
          <TodayStats today={loadState.stats.today} />

          {/* Progress bar(原 dashboard 页"概览进度条",含元音/辅音细分,取代 profile 原先的单条总进度） */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">
              {t("profile.overallProgress")}
            </h3>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-gray-600">
                  {t("profile.overallProgress")}
                </span>
                <span className="text-xs font-bold text-gray-500">
                  {loadState.stats.progress.overall.completed}/{loadState.stats.progress.overall.total} ({loadState.stats.progress.overall.percent}%)
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-400 rounded-full transition-all duration-500"
                  style={{ width: `${loadState.stats.progress.overall.percent}%` }}
                />
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-gray-600">{t("cat.vowel")}</span>
                <span className="text-xs font-bold text-gray-500">
                  {loadState.stats.progress.vowel.completed}/{loadState.stats.progress.vowel.total} ({loadState.stats.progress.vowel.percent}%)
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-fun-pink rounded-full transition-all duration-500"
                  style={{ width: `${loadState.stats.progress.vowel.percent}%` }}
                />
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-gray-600">{t("cat.consonant")}</span>
                <span className="text-xs font-bold text-gray-500">
                  {loadState.stats.progress.consonant.completed}/{loadState.stats.progress.consonant.total} ({loadState.stats.progress.consonant.percent}%)
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-fun-sky rounded-full transition-all duration-500"
                  style={{ width: `${loadState.stats.progress.consonant.percent}%` }}
                />
              </div>
            </div>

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

          {/* Week Activity(原 dashboard 页内容） */}
          <WeekActivity weekActivity={loadState.stats.weekActivity} />

          {/* Detailed stats */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">{t("profile.stats")}</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-amber-50 rounded-xl">
                <p className="text-2xl font-bold text-amber-600">
                  {loadState.stats.today.practiceCount}
                </p>
                <p className="text-xs text-amber-500">{t("profile.totalPractices")}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-xl">
                <p className="text-2xl font-bold text-green-600">
                  {loadState.stats.today.streak}
                </p>
                <p className="text-xs text-green-500">{t("profile.bestStreak")}</p>
              </div>
              <div className="text-center p-3 bg-primary-50 rounded-xl">
                <p className="text-2xl font-bold text-primary-600">
                  {loadState.progress.summary.completed}
                </p>
                <p className="text-xs text-primary-500">{t("status.completed")}</p>
              </div>
            </div>
          </div>

          {/* Recent Activity(原 dashboard 页内容） */}
          <RecentActivity records={loadState.stats.recentRecords} />
        </>
      )}

      {/* ── Sound Settings ───────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-700">{t("sfx.settingLabel")}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("sfx.settingHint")}</p>
        </div>
        <button
          type="button"
          onClick={() => setSfxMuted(!sfxMuted)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer
            ${sfxMuted ? "bg-gray-100 text-gray-400" : "bg-primary-50 text-primary-600"}`}
        >
          <span className="text-lg">{sfxMuted ? "🔇" : "🔊"}</span>
          {t(sfxMuted ? "sfx.unmute" : "sfx.mute")}
        </button>
      </div>

      {/* ── Countdown Speed Settings (S11) ────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-700">{t("countdownSpeed.settingLabel")}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("countdownSpeed.settingHint")}</p>
        </div>
        <div className="flex gap-1.5">
          {(["fast", "normal", "slow"] as const).map((speed) => (
            <button
              key={speed}
              type="button"
              onClick={() => setCountdownSpeed(speed)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap
                ${countdownSpeed === speed ? "bg-primary-50 text-primary-600" : "bg-gray-100 text-gray-400"}`}
            >
              {t(`countdownSpeed.${speed}`)}
            </button>
          ))}
        </div>
      </div>

      {/* ── Clear Data ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-red-200 p-5">
        <h3 className="text-sm font-bold text-red-500 mb-2">{t("profile.clearData")}</h3>
        <p className="text-xs text-gray-400 mb-3">{t("profile.clearDataWarning")}</p>

        {!showClearConfirm ? (
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="px-4 py-2 rounded-xl bg-red-50 text-red-500 text-sm font-bold
                       hover:bg-red-100 transition-colors cursor-pointer"
          >
            {t("profile.clearData")}
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-red-500">
              {t("profile.clearDataConfirm")}
            </span>
            <button
              type="button"
              onClick={handleClearData}
              disabled={clearing}
              className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold
                         hover:bg-red-600 disabled:opacity-50 cursor-pointer"
            >
              {clearing ? "…" : t("logout.confirm")}
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              disabled={clearing}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-500 text-sm font-bold
                         hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
            >
              {t("logout.cancel")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
