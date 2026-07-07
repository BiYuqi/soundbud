import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useT, useLang } from "../../i18n/I18nContext";
import { useAuth } from "../../context/AuthContext";

export function MobileHeader() {
  const t = useT();
  const { lang, setLang } = useLang();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [menuOpen]);

  const handleLogout = () => {
    setShowLogout(false);
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <>
      <header className="md:hidden sticky top-0 z-40 bg-white border-b border-gray-200 safe-area-top">
        <div className="flex items-center justify-between px-4 h-14">
          {/* Logo */}
          <span className="text-lg font-extrabold text-primary-500 tracking-tight">
            PhonoKids
          </span>

          <div className="flex items-center gap-1">
            {/* Language toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === "zh" ? "en" : "zh")}
              className="px-2.5 py-1.5 rounded-lg text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              {t("lang.switch")}
            </button>

            {/* Store */}
            <button
              type="button"
              onClick={() => navigate("/store")}
              className="px-2 py-1.5 rounded-lg text-lg text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
              title={t("nav.store")}
            >
              🏪
            </button>

            {/* Menu button */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className={`flex items-center px-2 py-1.5 rounded-lg text-sm transition-colors cursor-pointer
                  ${menuOpen ? "bg-gray-100 text-gray-700" : "text-gray-500 hover:bg-gray-50"}`}
              >
                <span className="text-lg leading-none">⋯</span>
              </button>

              {/* Dropdown */}
              {menuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-40 bg-white rounded-xl border border-gray-200 shadow-lg shadow-gray-200/50 py-1 animate-pop-in origin-top-right">
                  {/* Profile */}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile");
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-600
                               hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <span>👤</span>
                    <span>{t("nav.profile")}</span>
                  </button>

                  {/* Divider */}
                  <div className="mx-3 my-1 border-t border-gray-100" />

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setShowLogout(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-500
                               hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <span>🚪</span>
                    <span>{t("nav.logout")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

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
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-500 font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
              >
                {t("logout.cancel")}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors cursor-pointer"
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
