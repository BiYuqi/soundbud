import { useState, useEffect, useCallback, type ReactNode } from "react";
import { useT } from "../i18n/I18nContext";
import { useAuth } from "../context/AuthContext";
import { getProfileSummary, updateProfile, clearLearningData } from "../api/profile";
import type { ProfileSummaryResponse } from "../types/api";
import { useSfxMuted } from "../hooks/useSfxMuted";
import { useCountdownSpeed } from "../hooks/useCountdownSpeed";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";

const AVATARS = ["👤", "👦", "👧", "🧒", "🧑", "🎓"];

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; summary: ProfileSummaryResponse };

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
      const summary = await getProfileSummary();
      setLoadState({ status: "success", summary });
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

  // ─── Toggle auto-jump-to-next ────────────────────────
  const handleToggleAutoJump = async () => {
    const next = !(user?.autoJumpToNext ?? true);
    try {
      const result = await updateProfile({ autoJumpToNext: next });
      setUser(result.user);
    } catch {
      // Silently fail, consistent with avatar toggle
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
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary-600">{t("nav.profile")}</h1>

      {/* ── User Info ────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 text-center">
        {/* Avatar */}
        <button
          type="button"
          onClick={() => setShowAvatarPicker(!showAvatarPicker)}
          className="text-5xl hover:scale-110 transition-transform cursor-pointer"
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
        <p className="text-xs text-gray-400 mt-2 mb-0.5">@{user?.username}</p>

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
      </div>

      {/* ── Summary stats (v2 声音群岛真实数据, S16) ────── */}
      {loadState.status === "loading" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-white rounded-2xl border border-gray-200 animate-pulse" />
          ))}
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
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard
            icon={<img src={coinUrl} alt="" width={20} height={20} className="pixelated inline-block" />}
            value={loadState.summary.soundBlocks}
            label={t("profile.soundBlocks")}
          />
          <StatCard
            icon="📖"
            value={`${loadState.summary.codex.collected}/${loadState.summary.codex.total}`}
            label={t("profile.codexProgress")}
          />
          <StatCard
            icon="🏰"
            value={loadState.summary.base.builds}
            label={t("profile.baseBuilds")}
          />
          <StatCard
            icon="⚔️"
            value={loadState.summary.battle.victories}
            label={t("profile.battleVictories")}
          />
          <StatCard
            icon="🏆"
            value={`${loadState.summary.achievements.unlocked}/${loadState.summary.achievements.total}`}
            label={t("profile.achievementsUnlocked")}
          />
        </div>
      )}

      {/* ── Settings (压缩样式，S16) ───────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
        <div className="p-3.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-700">{t("sfx.settingLabel")}</h3>
            <p className="text-xs text-gray-400">{t("sfx.settingHint")}</p>
          </div>
          <button
            type="button"
            onClick={() => setSfxMuted(!sfxMuted)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0
              ${sfxMuted ? "bg-gray-100 text-gray-400" : "bg-primary-50 text-primary-600"}`}
          >
            <span className="text-base">{sfxMuted ? "🔇" : "🔊"}</span>
            {t(sfxMuted ? "sfx.unmute" : "sfx.mute")}
          </button>
        </div>

        <div className="p-3.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-700">{t("profile.autoJumpLabel")}</h3>
            <p className="text-xs text-gray-400">{t("profile.autoJumpHint")}</p>
          </div>
          <button
            type="button"
            onClick={handleToggleAutoJump}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0
              ${user?.autoJumpToNext ?? true ? "bg-primary-50 text-primary-600" : "bg-gray-100 text-gray-400"}`}
          >
            <span className="text-base">{(user?.autoJumpToNext ?? true) ? "✅" : "⬜"}</span>
            {t((user?.autoJumpToNext ?? true) ? "profile.autoJumpOn" : "profile.autoJumpOff")}
          </button>
        </div>

        <div className="p-3.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-700">{t("countdownSpeed.settingLabel")}</h3>
            <p className="text-xs text-gray-400">{t("countdownSpeed.settingHint")}</p>
          </div>
          <div className="flex gap-1 shrink-0">
            {(["fast", "normal", "slow"] as const).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setCountdownSpeed(speed)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap
                  ${countdownSpeed === speed ? "bg-primary-50 text-primary-600" : "bg-gray-100 text-gray-400"}`}
              >
                {t(`countdownSpeed.${speed}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Clear Data ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-red-200 p-3.5">
        <h3 className="text-sm font-bold text-red-500 mb-1.5">{t("profile.clearData")}</h3>
        <p className="text-xs text-gray-400 mb-2.5">{t("profile.clearDataWarning")}</p>

        {!showClearConfirm ? (
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="px-4 py-1.5 rounded-xl bg-red-50 text-red-500 text-sm font-bold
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
              className="px-4 py-1.5 rounded-xl bg-red-500 text-white text-sm font-bold
                         hover:bg-red-600 disabled:opacity-50 cursor-pointer"
            >
              {clearing ? "…" : t("logout.confirm")}
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              disabled={clearing}
              className="px-4 py-1.5 rounded-xl border border-gray-200 text-gray-500 text-sm font-bold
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

function StatCard({ icon, value, label }: { icon: ReactNode; value: string | number; label: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-3 text-center">
      <p className="text-xl leading-none mb-1">{icon}</p>
      <p className="text-lg font-bold text-gray-800 leading-tight">{value}</p>
      <p className="text-[11px] text-gray-400 leading-tight">{label}</p>
    </div>
  );
}
