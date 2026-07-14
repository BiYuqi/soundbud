import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useT, useLang } from "../../i18n/I18nContext";
import { useAuth } from "../../context/AuthContext";
import { useSfxMuted } from "../../hooks/useSfxMuted";
import { useFtue } from "../../context/FtueContext";

export function Sidebar() {
  const t = useT();
  const { lang, setLang } = useLang();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const ftue = useFtue();
  const [sfxMuted, setSfxMuted] = useSfxMuted();
  const [showLogout, setShowLogout] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // S14 海盗湾:FTUE 未完成时锁定,不给点(避免新号还没摸清捕声/合成就先撞 Boss)。
  const battleLocked = ftue.status !== "done";

  const navItems = [
    { to: "/base", icon: "🏠", label: t("nav.forest") },
    { to: "/learn", icon: "🗺️", label: t("nav.explore") },
    { to: "/battle", icon: "⚔️", label: t("nav.battle"), locked: battleLocked },
    { to: "/collection", icon: "📖", label: t("nav.collection") },
  ];

  return (
    <aside className={`hidden md:flex flex-col bg-white border-r border-gray-200 items-center py-4 gap-1 shrink-0 transition-all duration-300 ${collapsed ? "w-16" : "w-24"}`}>
      {/* Logo */}
      <div className={`mb-4 rounded-2xl bg-primary-500 flex items-center justify-center text-white font-bold shadow-md shadow-primary-200 transition-all duration-300 ${collapsed ? "w-10 h-10 text-lg" : "w-12 h-12 text-xl"}`}>
        {collapsed ? "P" : "PK"}
      </div>

      {/* Nav Items */}
      {navItems.map((item) =>
        item.locked ? (
          <button
            key={item.to}
            type="button"
            disabled
            title={t("battle.lockedTooltip")}
            className={`relative flex flex-col items-center gap-0.5 px-2 py-2.5 rounded-xl text-gray-300 cursor-not-allowed ${
              collapsed ? "w-[56px]" : "w-[88px]"
            }`}
          >
            <span className="text-2xl opacity-50">{item.icon}</span>
            <span className="absolute top-1 right-2 text-xs">🔒</span>
            {!collapsed && (
              <span className="text-xs font-semibold leading-tight">{item.label}</span>
            )}
          </button>
        ) : (
          <NavLink
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-2.5 rounded-xl transition-all duration-300 ${
                collapsed ? "w-[56px]" : "w-[88px]"
              } ${
                isActive
                  ? "bg-primary-100 text-primary-600"
                  : "text-gray-400 hover:bg-gray-100"
              }`
            }
          >
            <span className="text-2xl">{item.icon}</span>
            {!collapsed && (
              <span className="text-xs font-semibold leading-tight">{item.label}</span>
            )}
          </NavLink>
        ),
      )}

      <div className="mt-auto flex flex-col items-center gap-2 pb-2">
        {/* Profile */}
        <NavLink
          to="/profile"
          title={collapsed ? t("nav.profile") : undefined}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-2.5 rounded-xl transition-all duration-300 ${
              collapsed ? "w-[56px]" : "w-[88px]"
            } ${
              isActive
                ? "bg-primary-100 text-primary-600"
                : "text-gray-400 hover:bg-gray-100"
            }`
          }
        >
          <span className="text-2xl">👤</span>
          {!collapsed && (
            <span className="text-xs font-semibold leading-tight">{t("nav.profile")}</span>
          )}
        </NavLink>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={`flex flex-col items-center gap-0.5 py-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-all duration-300 cursor-pointer ${collapsed ? "w-[56px]" : "w-[88px]"}`}
          title={collapsed ? "Expand" : "Collapse"}
        >
          <span className="text-lg">{collapsed ? "▶" : "◀"}</span>
        </button>

        {/* Language switch — fixed width to prevent jitter */}
        <button
          type="button"
          onClick={() => setLang(lang === "zh" ? "en" : "zh")}
          className={`flex flex-col items-center gap-0.5 py-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-all duration-300 ${collapsed ? "w-[56px]" : "w-[88px]"}`}
          title={t("lang.label")}
        >
          <span className="text-xl">🌐</span>
          {!collapsed && (
            <span className="text-xs font-semibold leading-tight min-w-[2.5rem] text-center">
              {t("lang.switch")}
            </span>
          )}
        </button>

        {/* SFX mute toggle */}
        <button
          type="button"
          onClick={() => setSfxMuted(!sfxMuted)}
          className={`flex flex-col items-center gap-0.5 py-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-all duration-300 ${collapsed ? "w-[56px]" : "w-[88px]"}`}
          title={t(sfxMuted ? "sfx.unmute" : "sfx.mute")}
        >
          <span className="text-xl">{sfxMuted ? "🔇" : "🔊"}</span>
          {!collapsed && (
            <span className="text-xs font-semibold leading-tight">
              {t(sfxMuted ? "sfx.unmute" : "sfx.mute")}
            </span>
          )}
        </button>

        {/* Logout */}
        <button
          type="button"
          onClick={() => setShowLogout(true)}
          className={`flex flex-col items-center gap-0.5 py-2 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-400 transition-all duration-300 ${collapsed ? "w-[56px]" : "w-[88px]"}`}
        >
          <span className="text-xl">🚪</span>
          {!collapsed && (
            <span className="text-xs font-semibold leading-tight">{t("nav.logout")}</span>
          )}
        </button>
      </div>

      {/* Logout confirmation dialog */}
      {showLogout && (
        <div className="fixed inset-0 z-1000 flex items-center justify-center bg-black/20">
          <div className="bg-white rounded-2xl p-6 mx-4 max-w-xs w-full shadow-xl border border-gray-200 text-center">
            <span className="text-4xl mb-3 block">👋</span>
            <h3 className="text-lg font-bold text-gray-800">{t("logout.title")}</h3>
            <p className="text-sm text-gray-400 mt-1 mb-5">{t("logout.message")}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLogout(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-500 font-semibold hover:bg-gray-50 transition-colors"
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
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
              >
                {t("logout.confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
