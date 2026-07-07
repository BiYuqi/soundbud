import { useT } from "../i18n/I18nContext";

export function DashboardPage() {
  const t = useT();

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold text-primary-600">
        {t("dashboard.welcome")}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title={t("dashboard.phonemesLearned")} value="0" total="44" color="primary" />
        <StatCard title={t("dashboard.practiceScore")} value="--" total="100" color="secondary" />
        <StatCard title={t("dashboard.dayStreak")} value="0" total="🔥" color="fun-pink" />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  total,
  color,
}: {
  title: string;
  value: string;
  total: string;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    primary: "bg-primary-100 text-primary-600 border-primary-200",
    secondary: "bg-secondary-100 text-yellow-700 border-secondary-200",
    "fun-pink": "bg-pink-50 text-pink-500 border-pink-200",
  };

  return (
    <div
      className={`rounded-2xl border p-6 ${colorMap[color] || colorMap.primary}`}
    >
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-4xl font-bold mt-2">
        {value}
        <span className="text-lg font-normal opacity-60 ml-1">/ {total}</span>
      </p>
    </div>
  );
}
