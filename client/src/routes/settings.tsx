// S19 19.3 —— Settings 页,收纳原 Sidebar 杂项(语言切换/音效开关/登出,迁移 Sidebar 现有实现)。
// 普通 UI 页,不做像素化。占位分组(数据管理/关于/帮助/隐私/账号)仅静态条目,不实现功能。
// 倒计时档位设置(useCountdownSpeed)本来就在 /profile,不在这次删除的 Sidebar/移动端卡片上,
// 不搬(见任务文档 19.3 备注)。
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT, useLang } from "../i18n/I18nContext";
import { useAuth } from "../context/AuthContext";
import { useSfxMuted } from "../hooks/useSfxMuted";
import { BackToIslandButton } from "../components/layout/BackToIslandButton";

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
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-4 py-4 last:border-b-0">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-xl shrink-0" aria-hidden>{icon}</span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-700">{label}</p>
          {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function PlaceholderRow({ icon, label }: { icon: string; label: string }) {
  const t = useT();
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-4 py-4 last:border-b-0 opacity-60">
      <div className="flex items-center gap-3">
        <span className="text-xl" aria-hidden>{icon}</span>
        <p className="text-sm font-bold text-gray-700">{label}</p>
      </div>
      <span className="text-xs text-gray-400">{t("settings.comingSoon")}</span>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-gray-400">{title}</h2>
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">{children}</div>
    </div>
  );
}

export function SettingsPage() {
  const t = useT();
  const { lang, setLang } = useLang();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sfxMuted, setSfxMuted] = useSfxMuted();
  const [showLogout, setShowLogout] = useState(false);

  return (
    <div className="relative h-full w-full overflow-y-auto bg-gray-50">
      <BackToIslandButton />

      <div className="mx-auto max-w-xl px-4 py-6 pt-20">
        <h1 className="mb-5 text-xl font-extrabold text-gray-800">⚙️ {t("settings.title")}</h1>

        <SectionCard title={t("settings.general")}>
          <SettingRow
            icon="🌐"
            label={t("lang.label")}
            control={
              <button
                type="button"
                onClick={() => setLang(lang === "zh" ? "en" : "zh")}
                className="rounded-xl bg-primary-50 px-3 py-1.5 text-sm font-bold text-primary-600 hover:bg-primary-100 cursor-pointer"
              >
                {t("lang.switch")}
              </button>
            }
          />
          <SettingRow
            icon={sfxMuted ? "🔇" : "🔊"}
            label={t("sfx.settingLabel")}
            hint={t("sfx.settingHint")}
            control={
              <button
                type="button"
                onClick={() => setSfxMuted(!sfxMuted)}
                className={`rounded-xl px-3 py-1.5 text-sm font-bold cursor-pointer ${
                  sfxMuted ? "bg-gray-100 text-gray-400" : "bg-primary-50 text-primary-600"
                }`}
              >
                {t(sfxMuted ? "sfx.unmute" : "sfx.mute")}
              </button>
            }
          />
        </SectionCard>

        <SectionCard title={t("settings.account")}>
          <PlaceholderRow icon="👤" label={t("settings.account")} />
          <PlaceholderRow icon="🗂️" label={t("settings.dataManagement")} />
        </SectionCard>

        <SectionCard title={t("settings.about")}>
          <PlaceholderRow icon="ℹ️" label={t("settings.about")} />
          <PlaceholderRow icon="❓" label={t("settings.help")} />
          <PlaceholderRow icon="🔒" label={t("settings.privacy")} />
        </SectionCard>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <button
            type="button"
            onClick={() => setShowLogout(true)}
            className="flex w-full items-center gap-3 px-4 py-4 text-sm font-bold text-red-500 hover:bg-red-50 cursor-pointer"
          >
            <span aria-hidden>🚪</span>
            {t("nav.logout")}
          </button>
        </div>
      </div>

      {showLogout && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/20">
          <div className="mx-4 w-full max-w-xs rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-xl">
            <span className="mb-3 block text-4xl">👋</span>
            <h3 className="text-lg font-bold text-gray-800">{t("logout.title")}</h3>
            <p className="mt-1 mb-5 text-sm text-gray-400">{t("logout.message")}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLogout(false)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 font-semibold text-gray-500 hover:bg-gray-50 cursor-pointer"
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
                className="flex-1 rounded-xl bg-red-500 py-2.5 font-semibold text-white hover:bg-red-600 cursor-pointer"
              >
                {t("logout.confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
