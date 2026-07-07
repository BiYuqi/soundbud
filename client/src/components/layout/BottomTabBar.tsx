import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useT, useLang } from "../../i18n/I18nContext";
import { useAuth } from "../../context/AuthContext";

export function BottomTabBar() {
  const t = useT();
  const { lang, setLang } = useLang();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const tabItems = [
    { to: "/", icon: "🏠", label: t("nav.home") },
    { to: "/learn", icon: "📚", label: t("nav.learn") },
    { to: "/practice", icon: "✏️", label: t("nav.practice") },
    { to: "/review", icon: "📝", label: t("nav.review") },
    { to: "/profile", icon: "👤", label: t("nav.profile") },
  ];

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center py-1.5 safe-area-bottom z-50">
        {tabItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-lg text-xs transition-colors min-w-[3.5rem] ${
                isActive ? "text-primary-500" : "text-gray-400"
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-semibold">{item.label}</span>
          </NavLink>
        ))}

        {/* Language switch — fixed min-width to prevent jitter */}
        <button
          type="button"
          onClick={() => setLang(lang === "zh" ? "en" : "zh")}
          className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-lg text-xs text-gray-400 transition-colors min-w-[3.5rem]"
        >
          <span className="text-xl">🌐</span>
          <span className="font-semibold min-w-[2.5rem] text-center">{t("lang.switch")}</span>
        </button>

        {/* Logout */}
        <button
          type="button"
          onClick={() => setShowLogout(true)}
          className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-lg text-xs text-gray-400 transition-colors min-w-[3.5rem]"
        >
          <span className="text-xl">🚪</span>
          <span className="font-semibold">{t("nav.logout")}</span>
        </button>
      </nav>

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
    </>
  );
}
