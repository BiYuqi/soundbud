import { NavLink } from "react-router-dom";

interface NavItem {
  to: string;
  icon: string;
  label: string;
}

const navItems: NavItem[] = [
  { to: "/", icon: "🏠", label: "Home" },
  { to: "/learn", icon: "📚", label: "Learn" },
  { to: "/practice", icon: "✏️", label: "Practice" },
  { to: "/profile", icon: "👤", label: "Profile" },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-20 bg-white border-r border-gray-200 items-center py-6 gap-2 shrink-0">
      {/* Logo */}
      <div className="mb-6 text-2xl">🔤</div>

      {/* Nav Items */}
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-3 py-3 rounded-xl text-sm transition-colors w-full ${
              isActive
                ? "bg-primary-100 text-primary-600"
                : "text-gray-500 hover:bg-gray-100"
            }`
          }
        >
          <span className="text-2xl">{item.icon}</span>
          <span className="text-xs font-medium">{item.label}</span>
        </NavLink>
      ))}
    </aside>
  );
}
