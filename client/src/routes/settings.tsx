// S19 19.3 —— Settings 页,收纳原 Sidebar 杂项(语言切换/音效开关/登出,迁移 Sidebar 现有实现)。
// S22(2026-07-20 方向调整):原「小屋」建筑落地页方向作废,用户要求不在地图上放独立的
// 「成就」入口,整个原 /profile 页(头像/昵称/成长数据/自动跳转/倒计时/清除数据)+ 新增的
// 成就徽章墙全部并入这里,/profile 路由已删除(见 docs/tasks/s22-home-cottage.md)。
// S22 二轮:改用全站统一的 PixelCard(硬边描边+像素阴影)取代通用 iOS 风格白卡片,并砍掉
// 从未实现过的账号/数据管理/关于/帮助/隐私占位分组。
// S22 三轮:改双栏定高布局,避免整页滚动。
// S22 四轮(用户反馈"成就太大、黑色描边太丑、没设计感,要毛玻璃+极简"):Settings 是系统 UI 页
// 不是游戏场景,PixelCard 那套硬边框+像素阴影(游戏卡牌感)在这里显得笨重。改用页面本地的
// GlassCard(半透明白 + backdrop-blur + 柔和阴影,呼应 BackToIslandButton/其它页面导航胶囊
// 早就在用的 bg-white/85 backdrop-blur-sm 玻璃质感,只是这次把它用在大面板上)。
// 「成就太大」根因:右栏 flex-1 撑满整列高度,但成就格子只有 2 行,底下留一大块空白卡片——
// 改成 items-start 让左右两栏各自按内容高度收缩,不再互相拉伸。
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useT, useLang } from "../i18n/I18nContext";
import { useAuth } from "../context/AuthContext";
import { useSfxMuted } from "../hooks/useSfxMuted";
import { useCountdownSpeed } from "../hooks/useCountdownSpeed";
import { BackToIslandButton } from "../components/layout/BackToIslandButton";
import { getProfileSummary, updateProfile, clearLearningData } from "../api/profile";
import { getAchievements } from "../api/achievements";
import type { ProfileSummaryResponse, AchievementsResponse, AchievementItem } from "../types/api";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";
import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

const bgStyle = { backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" } as const;

const AVATARS = ["👤", "👦", "👧", "🧒", "🧑", "🎓"];

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; summary: ProfileSummaryResponse; achievements: AchievementsResponse };

function GlassCard({
  children,
  className,
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "danger";
}) {
  const toneClass = tone === "danger" ? "bg-red-50/70" : "bg-white/70";
  return (
    <div
      className={`rounded-2xl ${toneClass} p-4 shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-xl${
        className ? ` ${className}` : ""
      }`}
    >
      {children}
    </div>
  );
}

function SettingRow({
  icon,
  label,
  hint,
  control,
}: {
  icon: string;
  label: string;
  hint?: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-black/5 px-3 py-2 last:border-b-0">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-base shrink-0" aria-hidden>{icon}</span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-slate-700">{label}</p>
          {hint && <p className="truncate text-[10px] text-slate-400">{hint}</p>}
        </div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-1 px-1 text-xs font-bold text-white" style={{ textShadow: "0 1px 0 rgba(24,52,60,0.5)" }}>{children}</h2>;
}

function StatCard({ icon, value, label }: { icon: ReactNode; value: string | number; label: string }) {
  return (
    <div className="rounded-xl bg-white/50 p-2 text-center">
      <p className="mb-0.5 leading-none text-base">{icon}</p>
      <p className="text-sm font-bold leading-tight text-slate-700">{value}</p>
      <p className="truncate text-[10px] leading-tight text-slate-400">{label}</p>
    </div>
  );
}

function AchievementBadge({ item }: { item: AchievementItem }) {
  const t = useT();
  const revealed = item.unlocked || !item.hidden;
  const name = revealed ? item.name : t("settings.achievementHiddenName");
  const condition = revealed ? item.condition : t("settings.achievementHiddenCondition");
  return (
    <div
      className={`rounded-xl p-2 text-center transition-colors ${
        item.unlocked ? "bg-primary-100/70" : "bg-white/35 opacity-70"
      }`}
    >
      <p className="mb-0.5 text-lg leading-none">{revealed ? name.split(" ")[0] : "❔"}</p>
      <p className="line-clamp-1 text-[11px] font-bold leading-tight text-slate-700">
        {revealed ? name.split(" ").slice(1).join(" ") : name}
      </p>
      <p className="line-clamp-1 text-[10px] leading-tight text-slate-400">{condition}</p>
      {item.unlocked && (
        <p className="mt-0.5 flex items-center justify-center gap-1 text-[10px] font-bold text-primary-600">
          +{item.reward}
          <img src={coinUrl} alt="" width={10} height={10} className="pixelated inline-block" />
        </p>
      )}
    </div>
  );
}

export function SettingsPage() {
  const t = useT();
  const { lang, setLang } = useLang();
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [sfxMuted, setSfxMuted] = useSfxMuted();
  const [countdownSpeed, setCountdownSpeed] = useCountdownSpeed();
  const [showLogout, setShowLogout] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

  // Avatar / nickname edit state (merged from old /profile page)
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Clear data state
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const [summary, achievements] = await Promise.all([getProfileSummary(), getAchievements()]);
      setLoadState({ status: "success", summary, achievements });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  const handleToggleAutoJump = async () => {
    const next = !(user?.autoJumpToNext ?? true);
    try {
      const result = await updateProfile({ autoJumpToNext: next });
      setUser(result.user);
    } catch {
      // Silently fail, consistent with avatar toggle
    }
  };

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
    <div className="relative h-full w-full overflow-hidden" style={bgStyle}>
      <BackToIslandButton />

      <div className="mx-auto flex h-full max-w-5xl flex-col gap-2 px-6 pb-4 pt-16">
        <h1
          className="shrink-0 text-lg font-extrabold text-white"
          style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}
        >
          ⚙️ {t("settings.title")}
        </h1>

        <div className="grid min-h-0 flex-1 grid-cols-[300px_1fr] items-start gap-4">
          {/* ── Left: profile + all settings rows ──────────── */}
          <div className="flex flex-col gap-2">
            <div>
              <SectionTitle>{t("settings.profileSection")}</SectionTitle>
              <GlassCard className="p-3! text-center">
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                  className="text-3xl transition-transform hover:scale-110 cursor-pointer"
                  aria-label={t("profile.chooseAvatar")}
                >
                  {user?.avatar ?? "👤"}
                </button>

                {showAvatarPicker && (
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                    {AVATARS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => handleSelectAvatar(a)}
                        className={`rounded-lg p-1 text-xl transition-all hover:scale-125 cursor-pointer
                          ${a === (user?.avatar ?? "👤") ? "bg-primary-100 ring-2 ring-primary-400" : "bg-white/50"}`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                )}

                <p className="mt-1 text-[10px] text-slate-400">@{user?.username}</p>

                {editingNickname ? (
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    <input
                      type="text"
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveNickname();
                        if (e.key === "Escape") setEditingNickname(false);
                      }}
                      className="w-28 rounded-lg bg-white/70 px-2 py-1 text-center text-sm font-bold
                                 focus:outline-none focus:ring-2 focus:ring-primary-300"
                      maxLength={20}
                      autoFocus
                      disabled={saving}
                    />
                    <button
                      type="button"
                      onClick={handleSaveNickname}
                      disabled={saving}
                      className="rounded-lg bg-primary-500 px-2 py-1 text-xs font-bold text-white
                                 hover:bg-primary-600 disabled:opacity-50 cursor-pointer"
                    >
                      {saving ? "…" : t("profile.save")}
                    </button>
                  </div>
                ) : (
                  <div className="mt-0.5">
                    <span className="text-base font-bold text-slate-700">
                      {user?.nickname ?? t("profile.guest")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNicknameInput(user?.nickname ?? "");
                        setSaveMessage(null);
                        setEditingNickname(true);
                      }}
                      className="ml-1.5 text-[11px] font-semibold text-primary-500 hover:text-primary-600 cursor-pointer"
                    >
                      {t("profile.editNickname")}
                    </button>
                  </div>
                )}

                {saveMessage && (
                  <p
                    className={`mt-1 text-[10px] font-semibold ${
                      saveMessage.type === "ok" ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {saveMessage.text}
                  </p>
                )}
              </GlassCard>
            </div>

            <div>
              <SectionTitle>{t("settings.general")}</SectionTitle>
              <GlassCard className="p-0!">
                <SettingRow
                  icon="🌐"
                  label={t("lang.label")}
                  control={
                    <button
                      type="button"
                      onClick={() => setLang(lang === "zh" ? "en" : "zh")}
                      className="rounded-lg bg-primary-50 px-2 py-1 text-xs font-bold text-primary-600 hover:bg-primary-100 cursor-pointer"
                    >
                      {t("lang.switch")}
                    </button>
                  }
                />
                <SettingRow
                  icon={sfxMuted ? "🔇" : "🔊"}
                  label={t("sfx.settingLabel")}
                  control={
                    <button
                      type="button"
                      onClick={() => setSfxMuted(!sfxMuted)}
                      className={`rounded-lg px-2 py-1 text-xs font-bold cursor-pointer ${
                        sfxMuted ? "bg-slate-100 text-slate-400" : "bg-primary-50 text-primary-600"
                      }`}
                    >
                      {t(sfxMuted ? "sfx.unmute" : "sfx.mute")}
                    </button>
                  }
                />
                <SettingRow
                  icon={(user?.autoJumpToNext ?? true) ? "✅" : "⬜"}
                  label={t("profile.autoJumpLabel")}
                  control={
                    <button
                      type="button"
                      onClick={handleToggleAutoJump}
                      className={`rounded-lg px-2 py-1 text-xs font-bold cursor-pointer ${
                        (user?.autoJumpToNext ?? true) ? "bg-primary-50 text-primary-600" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {t((user?.autoJumpToNext ?? true) ? "profile.autoJumpOn" : "profile.autoJumpOff")}
                    </button>
                  }
                />
                <SettingRow
                  icon="⏱️"
                  label={t("countdownSpeed.settingLabel")}
                  control={
                    <div className="flex gap-1">
                      {(["fast", "normal", "slow"] as const).map((speed) => (
                        <button
                          key={speed}
                          type="button"
                          onClick={() => setCountdownSpeed(speed)}
                          className={`whitespace-nowrap rounded-lg px-1.5 py-1 text-[10px] font-bold transition-colors cursor-pointer
                            ${countdownSpeed === speed ? "bg-primary-50 text-primary-600" : "bg-slate-100 text-slate-400"}`}
                        >
                          {t(`countdownSpeed.${speed}`)}
                        </button>
                      ))}
                    </div>
                  }
                />
                <SettingRow
                  icon="🗑️"
                  label={t("profile.clearData")}
                  control={
                    <button
                      type="button"
                      onClick={() => setShowClearConfirm(true)}
                      className="rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-red-500 hover:bg-red-100 cursor-pointer"
                    >
                      {t("profile.clearData")}
                    </button>
                  }
                />
                <SettingRow
                  icon="🚪"
                  label={t("nav.logout")}
                  control={
                    <button
                      type="button"
                      onClick={() => setShowLogout(true)}
                      className="rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-red-500 hover:bg-red-100 cursor-pointer"
                    >
                      {t("nav.logout")}
                    </button>
                  }
                />
              </GlassCard>
            </div>
          </div>

          {/* ── Right: growth stats + achievements ─────────── */}
          <div className="flex flex-col gap-2">
            {loadState.status === "loading" && (
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-white/40" />
                ))}
              </div>
            )}

            {loadState.status === "error" && (
              <GlassCard className="text-center" tone="danger">
                <p className="font-semibold text-red-500">{loadState.message}</p>
                <button type="button" onClick={fetchData} className="mt-2 text-sm text-red-400 underline cursor-pointer">
                  {t("error.tryAgain")}
                </button>
              </GlassCard>
            )}

            {loadState.status === "success" && (
              <>
                <div>
                  <SectionTitle>{t("settings.growthSection")}</SectionTitle>
                  <GlassCard className="p-2!">
                    <div className="grid grid-cols-4 gap-2">
                      <StatCard
                        icon={<img src={coinUrl} alt="" width={16} height={16} className="pixelated inline-block" />}
                        value={loadState.summary.soundBlocks}
                        label={t("profile.soundBlocks")}
                      />
                      <StatCard
                        icon="📖"
                        value={`${loadState.summary.codex.collected}/${loadState.summary.codex.total}`}
                        label={t("profile.codexProgress")}
                      />
                      <StatCard icon="⚔️" value={loadState.summary.battle.victories} label={t("profile.battleVictories")} />
                      <StatCard
                        icon="🏆"
                        value={`${loadState.summary.achievements.unlocked}/${loadState.summary.achievements.total}`}
                        label={t("profile.achievementsUnlocked")}
                      />
                    </div>
                  </GlassCard>
                </div>

                <div>
                  <SectionTitle>{t("settings.achievementsSection")}</SectionTitle>
                  <GlassCard className="p-2!">
                    <div className="grid grid-cols-5 gap-2">
                      {loadState.achievements.achievements.map((item) => (
                        <AchievementBadge key={item.key} item={item} />
                      ))}
                    </div>
                  </GlassCard>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showClearConfirm && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/20">
          <GlassCard className="mx-4 w-full max-w-xs text-center" tone="danger">
            <span className="mb-3 block text-4xl">⚠️</span>
            <h3 className="text-lg font-bold text-slate-700">{t("profile.clearData")}</h3>
            <p className="mt-1 mb-5 text-sm text-slate-500">{t("profile.clearDataWarning")}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                disabled={clearing}
                className="flex-1 rounded-lg bg-white/70 py-2.5 font-semibold text-slate-500 hover:bg-white disabled:opacity-50 cursor-pointer"
              >
                {t("logout.cancel")}
              </button>
              <button
                type="button"
                onClick={handleClearData}
                disabled={clearing}
                className="flex-1 rounded-lg bg-red-500 py-2.5 font-semibold text-white hover:bg-red-600 disabled:opacity-50 cursor-pointer"
              >
                {clearing ? "…" : t("logout.confirm")}
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {showLogout && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/20">
          <GlassCard className="mx-4 w-full max-w-xs text-center">
            <span className="mb-3 block text-4xl">👋</span>
            <h3 className="text-lg font-bold text-slate-700">{t("logout.title")}</h3>
            <p className="mt-1 mb-5 text-sm text-slate-500">{t("logout.message")}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLogout(false)}
                className="flex-1 rounded-lg bg-white/70 py-2.5 font-semibold text-slate-500 hover:bg-white cursor-pointer"
              >
                {t("logout.cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogout(false);
                  logout();
                  navigate("/login");
                }}
                className="flex-1 rounded-lg bg-red-500 py-2.5 font-semibold text-white hover:bg-red-600 cursor-pointer"
              >
                {t("logout.confirm")}
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
