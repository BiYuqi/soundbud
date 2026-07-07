import { NavLink } from "react-router-dom";

interface TabItem {
  to: string;
  icon: string;
  label: string;
}

const tabItems: TabItem[] = [
  { to: "/", icon: "🏠", label: "Home" },
  { to: "/learn", icon: "📚", label: "Learn" },
  { to: "/practice", icon: "✏️", label: "Practice" },
  { to: "/profile", icon: "👤", label: "Profile" },
];

export function BottomTabBar() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center py-2 safe-area-bottom z-50">
      {tabItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-xs transition-colors ${
              isActive
                ? "text-primary-500"
                : "text-gray-400"
            }`
          }
        >
          <span className="text-xl">{item.icon}</span>
          <span className="font-medium">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
