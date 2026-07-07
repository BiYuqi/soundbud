import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useT, useLang } from "../../i18n/I18nContext";
import { useAuth } from "../../context/AuthContext";

export function Sidebar() {
  const t = useT();
  const { lang, setLang } = useLang();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const navItems = [
    { to: "/", icon: "🏠", label: t("nav.home") },
    { to: "/learn", icon: "📚", label: t("nav.learn") },
    { to: "/practice", icon: "✏️", label: t("nav.practice") },
    { to: "/review", icon: "📝", label: t("nav.review") },
    { to: "/profile", icon: "👤", label: t("nav.profile") },
  ];

  return (
    <aside className="hidden md:flex flex-col w-24 bg-white border-r border-gray-200 items-center py-4 gap-1 shrink-0">
      {/* Logo */}
      <div className="mb-4 w-12 h-12 rounded-2xl bg-primary-500 flex items-center justify-center text-white text-xl font-bold shadow-md shadow-primary-200">PK</div>

      {/* Nav Items */}
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-2.5 rounded-xl transition-colors w-[88px] ${
              isActive
                ? "bg-primary-100 text-primary-600"
                : "text-gray-400 hover:bg-gray-100"
            }`
          }
        >
          <span className="text-2xl">{item.icon}</span>
          <span className="text-xs font-semibold leading-tight">{item.label}</span>
        </NavLink>
      ))}

      <div className="mt-auto flex flex-col items-center gap-2 pb-2">
        {/* Language switch — fixed width to prevent jitter */}
        <button
          type="button"
          onClick={() => setLang(lang === "zh" ? "en" : "zh")}
          className="w-[88px] flex flex-col items-center gap-0.5 py-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-colors"
          title={t("lang.label")}
        >
          <span className="text-xl">🌐</span>
          <span className="text-xs font-semibold leading-tight min-w-[2.5rem] text-center">
            {t("lang.switch")}
          </span>
        </button>

        {/* Logout */}
        <button
          type="button"
          onClick={() => setShowLogout(true)}
          className="w-[88px] flex flex-col items-center gap-0.5 py-2 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-400 transition-colors"
        >
          <span className="text-xl">🚪</span>
          <span className="text-xs font-semibold leading-tight">{t("nav.logout")}</span>
        </button>
      </div>

      {/* Logout confirmation dialog */}
      {showLogout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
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
