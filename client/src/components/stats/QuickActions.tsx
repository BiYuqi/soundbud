import { useNavigate } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";

interface QuickActionsProps {
  lastPhonemeId: number | null;
}

export function QuickActions({ lastPhonemeId }: QuickActionsProps) {
  const t = useT();
  const navigate = useNavigate();

  const actions = [
    {
      icon: "📚",
      label: t("dashboard.startLearning"),
      to: "/learn",
      disabled: false,
      color: "bg-primary-50 text-primary-600 border-primary-200 hover:bg-primary-100",
    },
    {
      icon: "🔄",
      label: t("dashboard.continueLast"),
      to: lastPhonemeId ? `/learn/phoneme/${lastPhonemeId}` : "#",
      disabled: lastPhonemeId === null,
      color: lastPhonemeId
        ? "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100"
        : "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed",
    },
    {
      icon: "✏️",
      label: t("dashboard.todayPractice"),
      to: "/practice",
      disabled: false,
      color: "bg-pink-50 text-pink-500 border-pink-200 hover:bg-pink-100",
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <h3 className="text-sm font-bold text-gray-700 mb-4">
        {t("dashboard.quickActions")}
      </h3>
      <div className="grid grid-cols-3 gap-3">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            disabled={action.disabled}
            onClick={() => navigate(action.to)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border
              transition-all active:scale-95 ${action.color}`}
          >
            <span className="text-2xl">{action.icon}</span>
            <span className="text-xs font-bold text-center leading-tight">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
