import { useT } from "../../i18n/I18nContext";
import type { StatsResponse } from "../../types/api";

interface TodayStatsProps {
  today: StatsResponse["today"];
}

export function TodayStats({ today }: TodayStatsProps) {
  const t = useT();

  const cards = [
    {
      icon: "🎓",
      value: String(today.phonemesLearned),
      total: "",
      label: t("dashboard.phonemesLearned"),
      color: "bg-primary-100 text-primary-600 border-primary-200",
    },
    {
      icon: "✏️",
      value: String(today.practiceCount),
      total: "",
      label: t("dashboard.practiceCount"),
      color: "bg-amber-50 text-amber-600 border-amber-200",
    },
    {
      icon: "🔥",
      value: String(today.streak),
      total: t("dashboard.days"),
      label: t("dashboard.dayStreak"),
      color: "bg-pink-50 text-pink-500 border-pink-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-2xl border p-5 ${card.color}`}
        >
          <span className="text-2xl">{card.icon}</span>
          <p className="text-xs font-medium opacity-80 mt-1">{card.label}</p>
          <p className="text-3xl font-bold mt-1">
            {card.value}
            {card.total && (
              <span className="text-sm font-normal opacity-60 ml-1">
                {card.total}
              </span>
            )}
          </p>
        </div>
      ))}
    </div>
  );
}
