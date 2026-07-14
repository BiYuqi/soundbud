import { NavLink } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";
import { useFtue } from "../../context/FtueContext";

export function BottomTabBar() {
  const t = useT();
  const ftue = useFtue();

  // S14 海盗湾:FTUE 未完成时锁定,不给点(避免新号还没摸清捕声/合成就先撞 Boss)。
  const battleLocked = ftue.status !== "done";

  const tabItems = [
    { to: "/base", icon: "🏠", label: t("nav.forest") },
    { to: "/learn", icon: "🗺️", label: t("nav.explore") },
    { to: "/battle", icon: "⚔️", label: t("nav.battle"), locked: battleLocked },
    { to: "/collection", icon: "📖", label: t("nav.collection") },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center py-1 safe-area-bottom z-50 min-h-[48px]">
      {tabItems.map((item) =>
        item.locked ? (
          <button
            key={item.to}
            type="button"
            disabled
            title={t("battle.lockedTooltip")}
            className="relative flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 rounded-lg text-xs min-w-[3.5rem] min-h-[44px] text-gray-300 cursor-not-allowed"
          >
            <span className="text-xl opacity-50">{item.icon}</span>
            <span className="absolute top-0 right-2 text-[10px]">🔒</span>
            <span className="font-semibold">{item.label}</span>
          </button>
        ) : (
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
        ),
      )}
    </nav>
  );
}
