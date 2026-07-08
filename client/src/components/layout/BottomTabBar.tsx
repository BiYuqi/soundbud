import { NavLink } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";

export function BottomTabBar() {
  const t = useT();

  const tabItems = [
    { to: "/dashboard", icon: "🏰", label: t("nav.forest") },
    { to: "/learn", icon: "🗺️", label: t("nav.explore") },
    { to: "/practice", icon: "⚔️", label: t("nav.challenge") },
    { to: "/collection", icon: "📖", label: t("nav.collection") },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center py-1 safe-area-bottom z-50 min-h-[48px]">
      {tabItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 rounded-lg text-xs transition-colors min-w-[3.5rem] min-h-[44px] ${
              isActive ? "text-primary-500" : "text-gray-400"
            }`
          }
        >
          <span className="text-xl">{item.icon}</span>
          <span className="font-semibold">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
